import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

export const fetchModels = async () => {
    return axios.get(`${API_BASE_URL}/models`);
};

export const uploadCv = async (formData) => {
    return axios.post(`${API_BASE_URL}/upload-cv`, formData);
};

export const updateExtractedText = async (data) => {
    return axios.post(`${API_BASE_URL}/update-extracted-text`, data);
};

export const screenCv = async (data) => {
    return axios.post(`${API_BASE_URL}/screen`, data);
};

export const tailorCv = async (data) => {
    return axios.post(`${API_BASE_URL}/tailor`, data);
};

export const fineTuneCv = async (data) => {
    return axios.post(`${API_BASE_URL}/fine-tune-cv`, data);
};

export const generatePdf = async (fileName) => {
    return axios.get(`${API_BASE_URL}/generate-pdf`, {
        params: { file_name: fileName },
        responseType: 'blob'
    });
};
