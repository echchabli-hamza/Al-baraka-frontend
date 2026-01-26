import { HttpInterceptorFn, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { tap, catchError } from 'rxjs';
import { throwError } from 'rxjs';

export const debugInterceptor: HttpInterceptorFn = (req, next) => {
    console.log(`Debug Interceptor: Requesting ${req.url}`);

    return next(req).pipe(
        tap((event) => {
            if (event instanceof HttpResponse) {
                console.log('Server Response:', event.body);
                let bodyStr = '';
                try {
                    bodyStr = event.body ? JSON.stringify(event.body, null, 2) : 'Empty Body';
                } catch (e) {
                    bodyStr = 'Body contains circular references or is too large to stringify';
                }

                setTimeout(() => {
                    alert(`SUCCESS [${req.url}]\nResponse: ${bodyStr}`);
                }, 100);
            }
        }),
        catchError((error: HttpErrorResponse) => {
            console.error('Server Error:', error);
            let errorStr = '';
            try {
                errorStr = error.error ? JSON.stringify(error.error, null, 2) : 'No detail';
            } catch (e) {
                errorStr = 'Error body could not be stringified';
            }

            alert(`ERROR [${req.url}]\nStatus: ${error.status}\nMessage: ${error.message}\nDetail: ${errorStr}`);
            return throwError(() => error);
        })
    );
};
