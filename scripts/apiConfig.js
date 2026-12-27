// src/config/apiConfig.js

const API_BASE_URL = 'https://d6d3-103-125-59-92.ngrok-free.app'; // Ganti dengan URL base API Anda

const API_ENDPOINTS = {
  LOGIN: '/api/login/submit',  
  JADWAL: '/api/jadwal/final',
  JADWAL_RUTIN: '/api/jadwal/rutin/user/',
  JADWAL_RUTIN_DETAIL: '/api/jadwal/rutin/detail/',
  JADWAL_KHUSUS_DETAIL: '/api/jadwal/khusus/detail/',
  BOOKING: '/api/booking/user/',
  BOOKING_DETAIL: '/api/booking/detail/',
  BOOKING_ADD: '/api/booking/tambah',
  BOOKING_CANCEL: '/api/booking/batal/',
  TUKAR_RUANGAN: '/api/tukar/user/',
  TUKAR_RUANGAN_DETAIL: '/api/tukar/detail/',
  TUKAR_RUANGAN_ADD: '/api/tukar/tambah',
  TUKAR_RUANGAN_CANCEL: '/api/tukar/batal/',
  RUANGAN: '/api/ruangan',
  KELAS: '/api/kelas',    
  NOTIFIKASI: '/api/notifikasi',    
};

export { API_BASE_URL, API_ENDPOINTS };