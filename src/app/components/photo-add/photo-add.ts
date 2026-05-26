import { Component, Input, OnInit } from '@angular/core';
import { File } from '@ionic-native/file';
import { Camera } from '@ionic-native/camera';
import { FilePath } from '@ionic-native/file-path';
import {
  ActionSheetController,
  ToastController,
  Platform,
} from 'ionic-angular';
import { from } from 'rxjs/observable/from';
import { FormGroup, FormArray } from '@angular/forms';

@Component({
  selector: 'photo-add',
  templateUrl: 'photo-add.html',
})
export class PhotoAddComponent implements OnInit {
  @Input('formGroup') form: FormGroup;
  lastImage: any;
  constructor(
    private file: File,
    private actionSheetCtrl: ActionSheetController,
    private toastCtrl: ToastController,
    private camera: Camera,
    private filePath: FilePath,
    private platform: Platform
  ) {}

  ngOnInit(): void {}

  get FilesNames() {
    const files = this.form.controls['files'].value;
    return files ? files.map((file) => file.name) : [];
  }

  get filesForm() {
    return this.form.get('files') as FormArray;
  }

  addFilePhoto(event) {
    if (event.target.files[0]) {
      this.form.controls['files'].setValue([
        ...this.form.controls['files'].value,
        event.target.files[0],
      ]);

      // this.filesForm.push(photo);
      console.log('Agregada foto!');

      // console.log(event);
    }
  }

  blobToImage(image) {
    // console.log(image);
    return 1;
  }

  removeFilePhoto(position) {
    let files: any[] = this.form.controls['files'].value;
    this.form.controls['files'].setValue(
      files.filter((val, index) => index !== position)
    );
    // this.filesForm.removeAt(position);
  }

  public presentActionSheet() {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Seleccionar imágen',
      buttons: [
        {
          text: 'Cargar desde galería',
          handler: () => {
            this.takePicture(this.camera.PictureSourceType.PHOTOLIBRARY);
          },
        },
        {
          text: 'Usar cámara',
          handler: () => {
            this.takePicture(this.camera.PictureSourceType.CAMERA);
          },
        },
        {
          text: 'Cancel',
          role: 'cancel',
        },
      ],
    });
    actionSheet.present();
  }

  public takePicture(sourceType) {
    // Create options for the Camera Dialog
    var options = {
      quality: 50,
      sourceType: sourceType,
      saveToPhotoAlbum: false,
      correctOrientation: true,
    };
    // Get the data of an image
    this.camera.getPicture(options).then(
      (imagePath) => {
        // console.log(imagePath);
        // Special handling for Android library
        if (
          this.platform.is('android') &&
          sourceType === this.camera.PictureSourceType.PHOTOLIBRARY
        ) {
          this.filePath.resolveNativePath(imagePath).then((filePath) => {
            // console.log(this.file.readAsDataURL(filePath));
            let correctPath = filePath.substr(0, filePath.lastIndexOf('/') + 1);
            let currentName = imagePath.substring(
              imagePath.lastIndexOf('/') + 1,
              imagePath.lastIndexOf('?')
            );
            this.copyFileToLocalDir(
              correctPath,
              currentName,
              this.createFileName()
            );
          });
        } else {
          var currentName = imagePath.substr(imagePath.lastIndexOf('/') + 1);
          var correctPath = imagePath.substr(0, imagePath.lastIndexOf('/') + 1);
          this.copyFileToLocalDir(
            correctPath,
            currentName,
            this.createFileName()
          );
        }
      },
      (err) => {
        this.presentToast('Error while selecting image.');
      }
    );
  }

  private createFileName() {
    var d = new Date(),
      n = d.getTime(),
      newFileName = n + '.jpg';
    return newFileName;
  }

  // Copy the image to a local folder
  private copyFileToLocalDir(namePath, currentName, newFileName) {
    this.file
      .copyFile(namePath, currentName, this.file.dataDirectory, newFileName)
      .then(
        (success) => {
          this.lastImage = newFileName;
          from(
            this.file.readAsDataURL(this.file.dataDirectory, newFileName)
          ).subscribe((data64) => {
            this.form.controls['files'].setValue([
              ...this.form.controls['files'].value,
              this.b64toBlob(data64),
            ]);
            // console.log(...this.form.controls['files'].value);
          });

          // console.log(this.file.dataDirectory + newFileName);
        },
        (error) => {
          this.presentToast('Error while storing file.');
        }
      );
  }

  private presentToast(text) {
    let toast = this.toastCtrl.create({
      message: text,
      duration: 3000,
      position: 'top',
    });
    toast.present();
  }

  b64toBlob(b64Data, contentType = '', sliceSize = 512) {
    const byteCharacters = atob(b64Data.split(`,`)[1]);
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
}
