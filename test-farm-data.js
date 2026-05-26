// Script para simular datos de login en localStorage y probar el funcionamiento

// Datos simulados de login (basados en tu ejemplo)
const loginResponse = {
    "message": "auth.success",
    "access_token": "119|RBUVhvtOA5ha9wypj74ZMVruOdwGOZw4sDh9RIbjf03ad531",
    "token_type": "Bearer",
    "user": {
        "id": 1,
        "username": "Héctor Marrero",
        "email": "hectormarrero91@gmail.com",
        "name": "Héctor Marrero",
        "farms": [
            {
                "id": 1,
                "name": "CeDis La Junta",
                "code": "C001",
                "farm_type_id": 1
            },
            {
                "id": 2,
                "name": "CeDis El Terrero", 
                "code": "C002",
                "farm_type_id": 1
            },
            {
                "id": 5,
                "name": "CeDis El Fuerte",
                "code": "M001",
                "farm_type_id": 2
            },
            {
                "id": 6,
                "name": "CeDis Guasave",
                "code": "M002", 
                "farm_type_id": 2
            },
            {
                "id": 8,
                "name": "CeDis Tecate",
                "code": "T001",
                "farm_type_id": 3
            },
            {
                "id": 18,
                "name": "CeDis Florido",
                "code": "T008", 
                "farm_type_id": 3
            }
        ],
        "farm_types": [
            {
                "id": 1,
                "table_name": "farms",
                "name": "farm_types",
                "description": "Planta Cuauhtémoc"
            },
            {
                "id": 2, 
                "table_name": "farms",
                "name": "farm_types",
                "description": "Planta Los Mochis"
            },
            {
                "id": 3,
                "table_name": "farms", 
                "name": "farm_types",
                "description": "Planta Tijuana"
            }
        ]
    }
};

// Función para simular el login
function simulateLogin() {
    console.log('🔄 Simulando login...');
    
    // Limpiar datos previos
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('farms');
    localStorage.removeItem('farm_types');
    localStorage.removeItem('selected_farm_type');
    localStorage.removeItem('selected_farm');
    
    // Simular guardado de datos de login
    localStorage.setItem('token', loginResponse.access_token);
    localStorage.setItem('user', JSON.stringify(loginResponse.user));
    localStorage.setItem('farms', JSON.stringify(loginResponse.user.farms));
    localStorage.setItem('farm_types', JSON.stringify(loginResponse.user.farm_types));
    
    console.log('✅ Login simulado exitosamente');
    console.log('📊 Datos guardados en localStorage:');
    console.log('- Token:', loginResponse.access_token);
    console.log('- Usuario:', loginResponse.user.name);
    console.log('- Farm Types:', loginResponse.user.farm_types.length);
    console.log('- Farms:', loginResponse.user.farms.length);
}

// Función para verificar los datos
function verifyData() {
    console.log('\n🔍 Verificando datos en localStorage...');
    
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const farms = JSON.parse(localStorage.getItem('farms') || '[]');
    const farmTypes = JSON.parse(localStorage.getItem('farm_types') || '[]');
    
    console.log('User:', user?.name);
    console.log('Farm Types:', farmTypes.map(ft => `${ft.id}: ${ft.description}`));
    console.log('Farms por tipo:');
    farmTypes.forEach(ft => {
        const farmsForType = farms.filter(f => f.farm_type_id === ft.id);
        console.log(`  ${ft.description}: ${farmsForType.map(f => `${f.name} (${f.code})`).join(', ')}`);
    });
}

// Función para simular selección
function simulateSelection() {
    console.log('\n🎯 Simulando selecciones...');
    
    const farmTypes = JSON.parse(localStorage.getItem('farm_types') || '[]');
    const farms = JSON.parse(localStorage.getItem('farms') || '[]');
    
    if (farmTypes.length > 0) {
        // Seleccionar "Planta Tijuana" (id: 3)
        const selectedFarmType = farmTypes.find(ft => ft.id === 3);
        localStorage.setItem('selected_farm_type', JSON.stringify(selectedFarmType));
        console.log(`✅ Farm Type seleccionado: ${selectedFarmType.description}`);
        
        // Seleccionar "CeDis Florido" 
        const selectedFarm = farms.find(f => f.id === 18);
        localStorage.setItem('selected_farm', JSON.stringify(selectedFarm));
        console.log(`✅ Farm seleccionado: ${selectedFarm.name} (${selectedFarm.code})`);
        
        console.log('\n🌐 URL que se agregará a las peticiones: ?farm_id=18&farm_type_id=3');
    }
}

// Ejecutar pruebas
console.log('🚀 Iniciando pruebas del sistema Farm...\n');
simulateLogin();
verifyData();
simulateSelection();

console.log('\n✅ Pruebas completadas. Ahora recarga la página /home para ver los selects funcionando.');
console.log('🔧 Abre las herramientas de desarrollador y ve a la pestaña Network para verificar que se agreguen los parámetros a las peticiones.');