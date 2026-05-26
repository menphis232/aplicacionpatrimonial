// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  // apiurl: 'http://127.0.0.1:8000/api/',
  // loginUrl: 'http://127.0.0.1:8000/api/',
  // imageUrl: 'http://127.0.0.1:8000/',

    apiurl: 'https://cdfsp.jeanlogistics.com/api/',
    loginUrl: 'https://cdfsp.jeanlogistics.com/api/',
    imageUrl: 'https://cdfsp.jeanlogistics.com/',

//     apiurl: 'https://stgcocasp.jeanlogistics.com/api/',
//     loginUrl: 'https://stgcocasp.jeanlogistics.com/api/',
//     imageUrl: 'https://stgcocasp.jeanlogistics.com/',
 };

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
