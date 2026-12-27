import axios from 'axios';

const api = axios.create({
    baseURL: 'http://192.168.1.13:8000/backend_mobile/api/',    
    timeout: 10000, //Timeout 10 detik    
});

export default api;