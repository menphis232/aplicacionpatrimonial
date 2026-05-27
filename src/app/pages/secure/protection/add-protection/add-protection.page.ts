import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ActionSheetController, NavController } from '@ionic/angular';
import { ToastService } from 'src/app/services/toast/toast.service';
import { format } from 'date-fns';
import { DataService } from 'src/app/services/data/data.service';

@Component({
  selector: 'app-add-protection',
  templateUrl: './add-protection.page.html',
  styleUrls: ['./add-protection.page.scss'],
})
export class AddProtectionPage implements OnInit {
  form: FormGroup;
  @Input() id: string | null = null;
  farmOptions: any = [];
  farmTypeOptions: any = [];
  responsibleOptions = [
    { id: 1, name: 'Responsible 1' },
    { id: 2, name: 'Responsible 2' }
  ];
  buildingOptions = [
    { id: 1, name: 'Building 1' },
    { id: 2, name: 'Building 2' }
  ];
  workScheduleOptions = [
    { id: 1, name: 'Schedule 1' },
    { id: 2, name: 'Schedule 2' }
  ];
  classificationOptions
  typeOptions 
  areas;
  workSchedule;
  
  constructor(
    private fb: FormBuilder,
    private dataService: DataService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private toastService: ToastService,
    private navController: NavController,
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      farm_id: [null, Validators.required],
      observations: [null],
      sections: this.fb.array([]) // Dinámicamente generaremos esto
    });
    this.loadFarms();
    this.loadWorkSchedule();
    this.loadAreas();
    this.loadType()
    this.loadClassification()
    this.loadEvaluationData();
  }

  loadFarms(): void {
    this.dataService.getFarms().subscribe(
      (data: any[]) => {
        this.farmOptions = data;
      },
      (error) => {
        console.error('Error al cargar las granjas:', error);
      }
    );
  }

  // Función para cargar datos de evaluación y generar el formulario dinámico
  loadEvaluationData(): void {
    this.dataService.getEvaluationData(2).subscribe((data: any) => {
      const sectionsArray = this.createSections(data.data.sections);
      console.log('section',data.data.sections)
      this.form.setControl('sections', this.fb.array(sectionsArray));
    }, error => {
      console.error('Error al cargar datos de evaluación:', error);
    });
  }

  createSections(sections): FormGroup[] {
    return sections.map(section => this.fb.group({
      section_id: [section.id, Validators.required],
      name: [section.name], 
      questions: this.fb.array(this.createQuestions(section.questions))
    }));
  }

  createQuestions(questions): FormGroup[] {
    return questions.map(question => this.fb.group({
      question_id: [question.id, Validators.required],
      answer_id: [null, Validators.required],
      answer_text: [null],
      name: [question.name],  // Agregar el nombre de la pregunta
      type: [question.type], 
      answers: this.fb.array(this.createAnswers(question.answers)) 
    }));
  }
  createAnswers(answers): FormGroup[] {
    return answers.map(answer => this.fb.group({
      id: [answer.id],  // El ID de la respuesta
      name: [answer.name],  // El nombre de la respuesta
      selected: [false]  // Para controlar si la respuesta está seleccionada (puede ser útil)
    }));
  }
  get sections(): FormArray {
    return this.form.get('sections') as FormArray;
  }


  cambioCentro(e) {
    const granja = e.value;
    console.log('test',granja)
    // this.form.get('farm_type_id').setValue(granja.farm_type_id);
    // this.form.get('responsible_id').setValue(granja.responsible_id);
    // this.form.get('building_id').setValue(granja.building_id);

    // this.form.get('location_image_id').setValue(granja.location_image_id);
    // this.form.get('permanent_admin_employees').setValue(granja.permanent_admin_employees);
    // this.form.get('permanent_operative_employees').setValue(granja.permanent_operative_employees);
    // this.form.get('temporal_admin_employees').setValue(granja.temporal_admin_employees);
    // this.form.get('temporal_operative_employees').setValue(granja.temporal_operative_employees);
    // this.form.get('unionized_admin_employees').setValue(granja.unionized_admin_employees);
    // this.form.get('unionized_operative_employees').setValue(granja.unionized_operative_employees);

  }

  get enviromentReports(): FormArray {
    return this.form.get('enviroment_report') as FormArray;
  }

  createEnviromentReport(): FormGroup {
    return this.fb.group({
      file_id: [null, Validators.required],
      description: [null]
    });
  }

  addEnviromentReport() {
    this.enviromentReports.push(this.createEnviromentReport());
  }

  removeEnviromentReport(index: number) {
    this.enviromentReports.removeAt(index);
  }

  get hazardousMaterials(): FormArray {
    return this.form.get('hazardous_materials') as FormArray;
  }

  createHazardousMaterial(): FormGroup {
    return this.fb.group({
      name: [null, Validators.required]
    });
  }

  addHazardousMaterial() {
    this.hazardousMaterials.push(this.createHazardousMaterial());
  }

  removeHazardousMaterial(index: number) {
    this.hazardousMaterials.removeAt(index);
  }

  get spaceDistributions(): FormArray {
    return this.form.get('space_distributions') as FormArray;
  }

  createSpaceDistribution(): FormGroup {
    return this.fb.group({
      farm_area_id: [null, Validators.required],
      description: [null],
      area_meters: [null, Validators.required],
      persons: [null, Validators.required],
      activities: [null, Validators.required],
      dangerous_sustances: [false, Validators.required],
      work_schedule_id: [null, Validators.required],
      working_hour_description: [null, Validators.required]
    });
  }

  addSpaceDistribution() {
    this.spaceDistributions.push(this.createSpaceDistribution());
  }

  removeSpaceDistribution(index: number) {
    this.spaceDistributions.removeAt(index);
  }

  get potentialEvents(): FormArray {
    return this.form.get('potential_events') as FormArray;
  }

  createPotentialEvent(): FormGroup {
    return this.fb.group({
      classification_id: [null, Validators.required],
      classification_description: [null],
      type_id: [null, Validators.required],
      type_description: [null],
      event_date: [null, Validators.required],
      observations: [null]
    });
  }

  addPotentialEvent() {
    this.potentialEvents.push(this.createPotentialEvent());
  }

  removePotentialEvent(index: number) {
    this.potentialEvents.removeAt(index);
  }

  get observations(): FormArray {
    return this.form.get('observations') as FormArray;
  }

  createObservation(): FormGroup {
    return this.fb.group({
      title: [null, Validators.required],
      description: [null],
      files: this.fb.array([this.createFile()])
    });
  }

  addObservation() {
    this.observations.push(this.createObservation());
  }

  removeObservation(index: number) {
    this.observations.removeAt(index);
  }

  getFilesControls(index: number): FormArray {
    return this.observations.at(index).get('files') as FormArray;
  }

  createFile(): FormGroup {
    return this.fb.group({
      file_id: [null, Validators.required],
      description: [null]
    });
  }

  addFile(observationIndex: number) {
    this.getFilesControls(observationIndex).push(this.createFile());
  }

  removeFile(observationIndex: number, fileIndex: number) {
    this.getFilesControls(observationIndex).removeAt(fileIndex);
  }

  onSubmit() {
    if (this.form.valid) {
      const formData = this.form.value;
      console.log('Form Data:', formData);
      // Perform save operation
    }
  }

  get mapData() {
    const formValue = { ...this.form.value };
    console.log(formValue);

    return {
      ...formValue,
      // date_evaluation: format(new Date(formValue.date_evaluation), 'yyyy-MM-dd'),
      // potential_events: this.mapPotentialEvents(formValue.potential_events),
      // observations: this.mapObservations(formValue.observations),
      // enviroment_report: this.mapEnviromentReport(formValue.enviroment_report),
      farm_id: formValue.farm_id?.id
    };
  }

  // mapObservations(observations: any[]): any[] {
  //   return observations.map(observation => ({
  //     ...observation,
  //     files: this.mapFiles(observation.files)
  //   }));
  // }

  mapObservations(observations: any[]): any[] {
    return observations.map(observation => ({
      title: observation.title,
      description: observation.description,
      files: observation.files.map(file => ({
        file_id: Array.isArray(file.file_id) ? file.file_id[0].id : file.file_id?.id || file.file_id,  // Ajuste aquí
        description: file.description
      }))
    }));
  }
  

  mapPotentialEvents(potentialEvents: any[]): any[] {
    return potentialEvents.map(event => ({
      ...event,
      event_date: format(new Date(event.event_date), 'yyyy-MM-dd')
    }));
  }

  // mapEnviromentReport(enviromentReport: any[]): any[] {
  //   return enviromentReport.map(report => ({
  //     file_id: Array.isArray(report.file_id) && report.file_id.length > 0 ? report.file_id[0].id : null,
  //     description: report.description
  //   }));
  // }

  mapEnviromentReport(enviromentReport: any[]): any[] {
    return enviromentReport.map(report => ({
      file_id: Array.isArray(report.file_id) ? report.file_id[0].id : report.file_id?.id || report.file_id,  // Ajuste aquí
      description: report.description
    }));
  }

  mapFiles(files: any[]): any[] {
    return files?.map(file => {
      const rawFileId = Array.isArray(file.file_id) ? file.file_id[0]?.id : file.file_id?.id;
      const fileId = parseInt(rawFileId, 10);
      return {
        file_id: isNaN(fileId) ? null : fileId, // O algún valor por defecto que quieras manejar
        description: file.description
      };
    }) || [];
  }

  loadWorkSchedule(): void {
    this.dataService.workSchedule().subscribe(
      (data: any[]) => {
        this.workSchedule = data;
      },
      (error) => {
        console.error('Error al cargar los horarios:', error);
      }
    );
  }

  loadAreas(): void {
    this.dataService.areas().subscribe(
      (data: any[]) => {
        this.areas = data;
      },
      (error) => {
        console.error('Error al cargar las áreas:', error);
      }
    );
  }

  loadType() : void {
    
    this.dataService.typesEvent().subscribe(
      (data: any[]) => {
        this.typeOptions = data;
      },
      (error) => {
        console.error('Error al cargar las tipos:', error);
      }
    );
  }

  loadClassification() : void {
    
    this.dataService.classificationEvent().subscribe(
      (data: any[]) => {
        this.classificationOptions = data;
      },
      (error) => {
        console.error('Error al cargar las tipos:', error);
      }
    );
  }

  

  // save(): void {
  //   console.log(this.mapData);
  //   this.dataService.vulnerabilitySave(this.mapData).subscribe((response: any) => {
  //     if (response) {
  //       this.toastService.presentToast('Hecho', 'Vulnerabilidad registrada correctamente!', 'top', 'success', 4000);
  //       this.navController.navigateRoot('/list-vulnerability'); 
  //     }
  //   });
  // }

  save() {
    const formValue = this.mapData;
  
    // Procesar el objeto sections para eliminar 'name' y 'answers'
    const processedSections = formValue.sections.map(section => {
      const processedQuestions = section.questions.map(question => {
        return {
          question_id: question.question_id,
          answer_id: question.answer_id,
          answer_text: question.answer_text,
       
        };
      });
  
      return {
        section_id: section.section_id,
        questions: processedQuestions
      };
    });
  
    // Ahora puedes usar el objeto processedSections para enviarlo o guardarlo
    const finalData = {
      ...formValue,
      sections: processedSections
    };
  
    console.log(finalData);
  
    // Aquí llamas al servicio para guardar la evaluación con el objeto finalData
    this.dataService.protectionSave(finalData).subscribe(
      response => {
        this.toastService.presentToast('Hecho', 'Evaluacion de protección registrada correctamente!', 'top', 'success', 4000);
        this.router.navigate(['/list-protection']);
      },
      error => {
        console.error('Error al guardar la evaluación:', error);
        this.toastService.presentToast('Error', 'Contacte con soporte!', 'top', 'danger', 4000);
        // this.toastService.presentToast('Hubo un error al guardar la evaluación.');
      }
    );
  }
}
