import { Component, EventEmitter, forwardRef, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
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
    const image = await Camera.getPhoto({
      quality: 50,
      resultType: CameraResultType.Uri,
      source: source,
      correctOrientation: true,
    });

    const loading = await this.loadingCtrl.create({
      message: 'Cargando evidencia en el servidor, por favor espere',
      spinner: 'dots',
    });

    await loading.present();

    try {
      const fileName = this.createFileName();
      const savedFile = await this.saveImage(image, fileName);

      if (savedFile) {
        const filePath = savedFile.uri;
        const fileData = await Filesystem.readFile({
          path: filePath,
        });

        const base64Data = fileData.data;
        const blob = this.b64toBlob(base64Data, 'image/jpeg');
        const file = new File([blob], fileName, { type: 'image/jpeg' });

        await this.uploadFile(file);
      }
    } catch (error) {
      console.error('Error al tomar foto:', error);
    } finally {
      await loading.dismiss();
    }
  }

  private createFileName() {
    const d = new Date(),
      n = d.getTime(),
      newFileName = n + '.jpg';
    return newFileName;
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
