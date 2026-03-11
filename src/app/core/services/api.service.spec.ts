import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ApiService } from './api.service';
import { API_URL } from '../tokens/api.token';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:5000/api';

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: baseUrl }
      ],
    });

    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // ========== GET ==========
  describe('get()', () => {
    it('should make a GET request to the correct URL', () => {
      service.get('metas').subscribe();

      const req = httpMock.expectOne(`${baseUrl}/metas`);
      expect(req.request.method).toBe('GET');
      req.flush({});
    });

    it('should include Content-Type header', () => {
      service.get('metas').subscribe();

      const req = httpMock.expectOne(`${baseUrl}/metas`);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({});
    });

    it('should include Authorization header when token exists', () => {
      localStorage.setItem('token', 'test-token-123');

      service.get('metas').subscribe();

      const req = httpMock.expectOne(`${baseUrl}/metas`);
      expect(req.request.headers.get('Authorization')).toBe('Bearer test-token-123');
      req.flush({});
    });

    it('should NOT include Authorization header when no token', () => {
      service.get('metas').subscribe();

      const req = httpMock.expectOne(`${baseUrl}/metas`);
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    });

    it('should return typed response', () => {
      const mockResponse = { success: true, data: [] };

      service.get<{ success: boolean; data: unknown[] }>('metas').subscribe((res) => {
        expect(res).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${baseUrl}/metas`);
      req.flush(mockResponse);
    });
  });

  // ========== POST ==========
  describe('post()', () => {
    it('should make a POST request with body', () => {
      const body = { title: 'New Goal' };

      service.post('metas', body).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/metas`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(body);
      req.flush({});
    });

    it('should include auth headers', () => {
      localStorage.setItem('token', 'my-token');

      service.post('auth/login', { email: 'a@b.c', password: '123' }).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/auth/login`);
      expect(req.request.headers.get('Authorization')).toBe('Bearer my-token');
      req.flush({});
    });
  });

  // ========== PUT ==========
  describe('put()', () => {
    it('should make a PUT request with body', () => {
      const body = { title: 'Updated Goal' };

      service.put('metas/123', body).subscribe();

      const req = httpMock.expectOne(`${baseUrl}/metas/123`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(body);
      req.flush({});
    });
  });

  // ========== DELETE ==========
  describe('delete()', () => {
    it('should make a DELETE request', () => {
      service.delete('metas/123').subscribe();

      const req = httpMock.expectOne(`${baseUrl}/metas/123`);
      expect(req.request.method).toBe('DELETE');
      req.flush({});
    });

    it('should include Authorization header for delete', () => {
      localStorage.setItem('token', 'admin-token');

      service.delete('metas/456').subscribe();

      const req = httpMock.expectOne(`${baseUrl}/metas/456`);
      expect(req.request.headers.get('Authorization')).toBe('Bearer admin-token');
      req.flush({});
    });
  });
});
