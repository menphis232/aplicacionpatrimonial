import { Component, EventEmitter, forwardRef, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Capacitor } from '@capacitor/core';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Filesystem, Directory, WriteFileResult } from '@capacitor/filesystem';
import { LoadingController, Platform, ActionSheetController } from '@ionic/angular';
import { DataService } from 'src/app/services/data/data.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'take-photo',
  templateUrl: 'take-photo.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TakePhotoComponent),
      multi: true,
    },
  ],
})
export class TakePhotoComponent implements OnInit, ControlValueAccessor {
  @Input('name') name = 'Porfavor cargue su imagen';
  @Input() accept: string = '*';
  @Input() capture: string = '';
  @Input() isMultiple: boolean = false;
  @Input() formControlName: string;
  @Input() api_delete: string = "/images/";
  @Input() deleteOnlyLocal: Boolean = false;
  @Output() change = new EventEmitter<any>();
  @Output() uploadSuccess = new EventEmitter<any>();
  rutaImagen=environment.imageUrl+'files/download/';
  images: any[] = [];
  filesUpload: any[] = [];
  uploaded: boolean = false;
  disabled: boolean;
  control: AbstractControl;

  constructor(
    private platform: Platform,
    private loadingCtrl: LoadingController,
    public actionSheetCtrl: ActionSheetController,
    private fileProvider: DataService
  ) {}

  onChange = (_) => {};
  onTouch = () => {};

  writeValue(images: any): void {
    console.log('take-photo writeValue - Recibiendo:', images);
    
    if (images) {
      // Si es un array anidado [[file]], tomar el primer elemento
      if (Array.isArray(images) && images.length > 0 && Array.isArray(images[0])) {
        this.images = images[0];
      } else if (Array.isArray(images)) {
        this.images = images;
      } else {
        this.images = [images];
      }
      
      // Asegurar que images sea un array
      if (!Array.isArray(this.images)) {
        this.images = [this.images];
      }
      
      // Sincronizar filesUpload con images para consistencia
      this.filesUpload = [...this.images];
      console.log('take-photo writeValue - Imágenes cargadas:', this.images.length);
      console.log('take-photo writeValue - Primera imagen:', this.images[0]);
    } else {
      this.images = [];
      this.filesUpload = [];
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  ngOnInit(): void {
    console.log('URL base de imágenes:', this.rutaImagen);
    // Any additional initialization logic here
  }

  async takePhoto(source: any) {
    try {
      console.log('INICIANDO TOMA DE FOTO CON SOURCE:', source);
      const image = await Camera.getPhoto({
        quality: 60,
        width: 1024,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: source,
        correctOrientation: true,
      });
      console.log('FOTO CAPTURADA (image object pwa):', image);

      const loading = await this.loadingCtrl.create({
        message: 'Cargando evidencia en el servidor, por favor espere',
        spinner: 'dots',
      });

      await loading.present();

      try {
        const fileName = this.createFileName();
        const file = await this.buildFileForUpload(image, fileName);
        console.log('ARCHIVO PROCESADO (file/blob listo para FormData):', file);

        if (file && file.size > 0) {
          console.log(`Subiendo archivo de ${file.size} bytes. Tipo: ${file.type || 'desconocido'}`);
          await this.uploadFile(file);
        } else {
          console.error('ABORTANDO SUBIDA: La imagen generada está vacía (size 0 o nula). file=', file);
        }
      } catch (innerError) {
        console.error('Error al preparar o subir archivo:', innerError);
      } finally {
        await loading.dismiss();
      }
    } catch (cameraError) {
      console.error('ERROR AL ABRIR CÁMARA O TOMAR FOTO:', cameraError);
    }
  }

  private createFileName() {
    const d = new Date(),
      n = d.getTime(),
      newFileName = n + '.jpg';
    return newFileName;
  }

  /**
   * PWA / web: evita Filesystem (IndexedDB) y obtiene el binario con fetch(webPath).
   * Nativo: escribe y lee con el mismo path + Directory.Data (readFile debe usar directory, no solo uri).
   */
  private async compressImageWeb(blob: Blob, maxWidth: number, quality: number): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob(
            (compressedBlob) => {
              if (compressedBlob) {
                resolve(compressedBlob);
              } else {
                resolve(blob);
              }
            },
            'image/jpeg',
            quality
          );
        } else {
          resolve(blob);
        }
      };
      img.onerror = (e) => reject(e);
      img.src = URL.createObjectURL(blob);
    });
  }

  private async buildFileForUpload(
    image: Photo,
    fileName: string
  ): Promise<File | null> {
    if (Capacitor.getPlatform() === 'web') {
      try {
        const webPath = image.webPath;
        if (!webPath) return null;

        const response = await fetch(webPath);
        let blob: any = await response.blob();
        
        if (!blob || blob.size === 0) return null;

        // Comprimir imagen usando Canvas para evitar Payload vacíos y rechazo del PHP backend (límite 2MB)
        if (blob.size > 1024 * 1024) { // Si pesa más de 1MB, comprimir a 1024px
          blob = await this.compressImageWeb(blob, 1024, 0.7);
        }

        // Crear una instancia real de File (Bypassing iOS proxy issues)
        const finalFile = new File([blob], fileName, { type: blob.type || 'image/jpeg' });
        
        return finalFile;
      } catch (err) {
        console.error('Error procesando el blob en PWA:', err);
        return null;
      }
    }

    const savedFile = await this.saveImage(image, fileName);
    if (!savedFile) {
      return null;
    }
    return this.fileFromSavedImage(fileName, savedFile);
  }

  private async fileFromSavedImage(
    fileName: string,
    _saved: WriteFileResult
  ): Promise<File> {
    const fileData = await Filesystem.readFile({
      path: fileName,
      directory: Directory.Data,
    });

    const raw = fileData.data;
    if (raw instanceof Blob) {
      return new File([raw], fileName, { type: raw.type || 'image/jpeg' });
    }

    const base64Data = raw as string;
    if (!base64Data || !String(base64Data).trim()) {
      throw new Error('Lectura de imagen vacía');
    }

    const blob = this.b64toBlob(base64Data, 'image/jpeg');
    return new File([blob], fileName, { type: 'image/jpeg' });
  }

  private async saveImage(photo, fileName) {
    const base64Data = await this.readAsBase64(photo);

    const savedFile = await Filesystem.writeFile({
      path: fileName,
      data: base64Data,
      directory: Directory.Data,
    });

    return savedFile;
  }

  private async readAsBase64(photo) {
    const response = await fetch(photo.webPath);
    const blob = await response.blob();

    return await this.convertBlobToBase64(blob) as string;
  }

  private convertBlobToBase64(blob: Blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        resolve(reader.result);
      };
      reader.readAsDataURL(blob);
    });
  }

  b64toBlob(b64Data, contentType = '', sliceSize = 512) {
    // Remove the prefix if exists
    const byteCharacters = atob(b64Data.replace(/^data:image\/(png|jpeg|jpg);base64,/, ''));
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize);

      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    const blob = new Blob(byteArrays, { type: contentType });
    return blob;
  }

  async uploadFile(file: any) {
    file.progress = 0; // Inicializar el progreso en 0
    const progressInterval = setInterval(() => {
      if (file.progress === 90 || file.progress === 100) {
        clearInterval(progressInterval);
        return;
      }
      file.progress += 10;
    }, 500);

    const formData = new FormData();
    formData.append("file", file);
    console.log('ENVIANDO FORMDATA AL BACKEND. File name:', file.name, 'Size:', file.size);

    try {
      const response = await this.fileProvider.uploadWithProgress(formData).toPromise();
      file.progress = 100;
      const FILE_UPLOAD = response.data;
      this.filesUpload.push(FILE_UPLOAD);
      this.emitChanges();
      this.images.push(FILE_UPLOAD)
      console.log('esrto viene',FILE_UPLOAD)
      this.uploadSuccess.emit(FILE_UPLOAD);
    } catch (error) {
      clearInterval(progressInterval);
      console.error('Error al subir el archivo', error);
    } finally {
      clearInterval(progressInterval);
    }
  }

  presentActionSheet() {
    this.actionSheetCtrl.create({
      header: 'Seleccionar imagen',
      subHeader: 'Elige cómo quieres agregar tu imagen',
      buttons: [
        {
          text: '📷 Tomar foto',
          icon: 'camera-outline',
          handler: () => {
            this.takePhoto(CameraSource.Camera);
          },
        },
        {
          text: '🖼️ Seleccionar de galería',
          icon: 'images-outline',
          handler: () => {
            this.takePhoto(CameraSource.Photos);
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          icon: 'close-outline',
        },
      ],
    }).then(actionSheet => actionSheet.present());
  }

  get isAndroid(): boolean {
    return this.platform.is('android');
  }

  get isIos(): boolean {
    return this.platform.is('ios');
  }

  get isWeb(): boolean {
    return this.platform.is('desktop');
  }

  emitChanges() {
    this.onTouch();
    // IMPORTANTE: Emitir TODAS las imágenes (existentes + nuevas), no solo filesUpload
    this.onChange(this.images);
    console.log('take-photo emitChanges - Total imágenes:', this.images.length);
  }

  onCommentChange() {
    this.emitChanges();
  }

  deleteFile(index: number) {
    const FILE_UPLOAD = this.images[index];
    const ROUTE_DELETE = `${this.api_delete}${FILE_UPLOAD.id}`;

    if (this.deleteOnlyLocal || !FILE_UPLOAD.created_at) {
      this.destroyLocal(index);
      return;
    }

    this.fileProvider.delete(ROUTE_DELETE).subscribe(() => this.destroyLocal(index));
  }

  destroyLocal(index: number) {
    this.images.splice(index, 1);
    // IMPORTANTE: También eliminar del array que se envía al formulario
    this.filesUpload.splice(index, 1);

    if (this.images.length == 0)
      this.uploaded = false;

    this.emitChanges();
  }

  download(index: number) {
    const file = this.images[index];
    // Implement download logic here
  }

  viewer(index: number) {
    const file = this.images[index];
    // Implement viewer logic here
  }

  onImageError(event: any, file: any) {
    console.error('Error al cargar la imagen:', file.name);
    console.error('URL intentada:', event.target.src);
    console.error('Ruta base:', this.rutaImagen);
    
    // Evitar bucle infinito - si ya es el placeholder, no cambiar
    if (event.target.src.includes('logo.png')) {
      return;
    }
    
    // Mostrar imagen de error o placeholder
    event.target.src = 'assets/logos/logo.png';
  }
}
