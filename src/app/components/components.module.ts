import { NgModule } from '@angular/core';
import { PhotoAddComponent } from './photo-add/photo-add';
import { IonicModule } from '@ionic/angular';
import { File } from '@ionic-native/file';
import { FilePath } from '@ionic-native/file-path';
import { TakePhotoComponent } from './take-photo/take-photo';
@NgModule({
  declarations: [PhotoAddComponent],
  imports: [IonicModule],
  exports: [PhotoAddComponent],
  // providers: [File, FilePath],
})
export class ComponentsModule {}
