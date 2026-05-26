import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ActionSheetController, NavController } from '@ionic/angular';
import { ToastService } from 'src/app/services/toast/toast.service';
import { DataService } from 'src/app/services/data/data.service';
import { format } from 'date-fns';

@Component({
  selector: 'app-incident-add',
  templateUrl: './incident-add.page.html',
  styleUrls: ['./incident-add.page.scss'],
})
export class IncidentAddPage implements OnInit {
  edit_profile_form: UntypedFormGroup;
  submit_attempt: boolean = false;
  form: FormGroup;
  farms
  filteredFarms = []; // Nueva propiedad para los CeDis filtrados
  typeFarm
  typeIncident
  // measurements // Array que contiene las unidades de medición disponibles (kg, litros, piezas, etc.)
  areas
  departments
  showIncidentTypeDescription: boolean = false; // Controla si mostrar el input para descripción del tipo de incidente
  showDepartmentDescription: boolean = false; // Controla si mostrar el input para descripción del departamento
  constructor(
    private formBuilder: UntypedFormBuilder,
    private toastService: ToastService,
    private navController: NavController,
    private actionSheetController: ActionSheetController,
    private fb: FormBuilder,
    private dataService:DataService
  ) { }





  ngOnInit(): void {
    this.form = this.fb.group({
      farm_id: [''],
      farm_type_id: [''],
      department_id: [''],
      event_date: [''],
      event_place: [''],
      incidence_type_id: [''],
      incidence_type_description: [''], // Campo para descripción cuando se selecciona "Otros" en tipo de incidente
      department_description: [''], // Campo para descripción cuando se selecciona "Otros" en área
      lost_money: [''], // Campo para el monto económico perdido en el incidente
      // quantity: [''], // Campo para la cantidad de productos/materiales afectados
      // measurement_id: [''], // Campo para la unidad de medición de la cantidad (kg, litros, piezas, etc.)
      observations: [''],
      files: this.fb.array([
        this.fb.group({
          file_id: [''],
          comment: ['']
        })
      ])
    });

    // Suscripción al cambio de valor en farm_id
    this.form.get('farm_id').valueChanges.subscribe(selectedFarm => {
      if (selectedFarm && selectedFarm.id) {
        // Asignar el farm_type_id del CEDIS seleccionado
        this.form.get('farm_type_id').setValue(selectedFarm.farm_type_id);
      }
    });

    // Suscripción al cambio de valor en incidence_type_id
    this.form.get('incidence_type_id').valueChanges.subscribe(selectedIncidentType => {
      this.onIncidentTypeChange(selectedIncidentType);
    });

    // Suscripción al cambio de valor en department_id
    this.form.get('department_id').valueChanges.subscribe(selectedDepartment => {
      this.onDepartmentChange(selectedDepartment);
    });

    this.loadFarms()
    this.loadTypeFarms()
    this.loadTypeIncident()
    // this.loadMeasurements()
    this.loadAreas();
    this.loadDepartments();
  }

  get files(): FormArray {
    return this.form.get('files') as FormArray;
  }

  addFile(): void {
    this.files.push(this.fb.group({
      file_id: [''],
      comment: ['']
    }));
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

  loadDepartments(): void {
    this.dataService.getDepartments().subscribe(
      (data: any[]) => {
        this.departments = data;
      },
      (error) => {
        console.error('Error al cargar los departamentos:', error);
      }
    );
  }

  // Función para manejar cambios en el tipo de incidente
  onIncidentTypeChange(selectedIncidentTypeId: number): void {
    // Mostrar el campo de descripción si se selecciona "Otros" (id 106)
    this.showIncidentTypeDescription = selectedIncidentTypeId === 106;
    
    // Limpiar el campo de descripción si no es "Otros"
    if (!this.showIncidentTypeDescription) {
      this.form.get('incidence_type_description').setValue('');
    }
  }

  // Función para manejar cambios en el departamento/área
  onDepartmentChange(selectedDepartmentId: number): void {
    // Mostrar el campo de descripción si se selecciona "Otros" (id 100)
    this.showDepartmentDescription = selectedDepartmentId === 100;
    
    // Limpiar el campo de descripción si no es "Otros"
    if (!this.showDepartmentDescription) {
      this.form.get('department_description').setValue('');
    }
  }

  // Función para filtrar CeDis cuando cambia la planta seleccionada
  onPlantaChange(event: any): void {
    const selectedPlantaId = event.value;
    this.filterFarmsByPlanta(selectedPlantaId);
    // Limpiar la selección de CeDis cuando cambia la planta
    this.form.get('farm_id').setValue('');
  }

  // Función para filtrar los CeDis por planta
  filterFarmsByPlanta(plantaId: number): void {
    if (plantaId && this.farms) {
      this.filteredFarms = this.farms.filter(farm => farm.farm_type_id === plantaId);
    } else {
      this.filteredFarms = [];
    }
  }

  removeFile(index: number): void {
    this.files.removeAt(index);
  }

  get mapData() {
    const formValue = { ...this.form.value };
    console.log(formValue);
    
    // Combinar la fecha seleccionada con la hora actual
    let eventDateTime;
    if (formValue.event_date) {
      const selectedDate = new Date(formValue.event_date);
      const currentTime = new Date();
      
      // Crear una nueva fecha combinando la fecha seleccionada con la hora actual
      eventDateTime = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        currentTime.getHours(),
        currentTime.getMinutes()
      );
    } else {
      eventDateTime = new Date();
    }
    
    // Construir el objeto de datos a enviar
    const dataToReturn = {
      ...formValue,
      farm_id: formValue.farm_id?.id || formValue.farm_id, // Aseguramos que se envíe el ID
      event_date: format(eventDateTime, 'yyyy-MM-dd HH:mm'),
      files: this.mapFiles(formValue.files),
    };
    
    // Solo incluir incidence_type_description si se está mostrando el campo (Otros seleccionado)
    if (!this.showIncidentTypeDescription) {
      delete dataToReturn.incidence_type_description;
    }
    
    // Solo incluir department_description si se está mostrando el campo (Otros seleccionado)
    if (!this.showDepartmentDescription) {
      delete dataToReturn.department_description;
    }
    
    return dataToReturn;
  }
  mapFiles(files: any[]): any[] {
    return files?.map(file => {
      const rawFileId = Array.isArray(file.file_id) ? file.file_id[0]?.id : file.file_id?.id;
      const fileId = parseInt(rawFileId, 10);
      return {
        file_id: isNaN(fileId) ? null : fileId, // O algún valor por defecto que quieras manejar
        comment: file.comment
      }
    }) || [];
  }
  
  save(): void {
    if (this.form.valid) {
      // Modificar el mapData para enviar solo el ID del farm_id
      const dataToSend = this.mapData;
      if (dataToSend.farm_id && dataToSend.farm_id.id) {
        dataToSend.farm_id = dataToSend.farm_id.id;
      }
      
      console.log(dataToSend);
      this.dataService.incidentsSave(dataToSend).subscribe((response:any)=>{
       if(response){
        this.toastService.presentToast('Hecho', 'Incidente registrado correctamente !', 'top', 'success', 4000);
        this.navController.navigateRoot('/incident'); 
       }
      })
    }
  }

    // Método para cargar los datos de las granjas
    loadFarms(): void {
      this.dataService.getFarms().subscribe(
        (data: any[]) => {
          this.farms = data;
          this.filteredFarms = []; // Inicializar como array vacío
        },
        (error) => {
          // console.error('Error al cargar las granjas:', error);
        }
      );
    }
    loadTypeFarms(): void {
      this.dataService.typeFarms().subscribe(
        (data: any[]) => {
          this.typeFarm = data;
        },
        (error) => {
          // console.error('Error al cargar los tipos de granjas:', error);
        }
      );
    }
    loadTypeIncident(): void {
      this.dataService.typeIncident().subscribe(
        (data: any[]) => {
          this.typeIncident = data;
        },
        (error) => {
          // console.error('Error al cargar los tipos de granjas:', error);
        }
      );
    }


    // Método para cargar las unidades de medición disponibles
    // Carga las opciones de medición (kg, litros, piezas, etc.) desde el servicio
    /*
    loadMeasurements(): void {
      this.dataService.messurements().subscribe(
        (data: any[]) => {
          this.measurements = data;
        },
        (error) => {
          // console.error('Error al cargar las unidades de medición:', error);
        }
      );
    }
    */

}