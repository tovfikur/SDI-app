import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = 'https://demo.kendroo.com';
const DB_NAME = 'field_force';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add session token
apiClient.interceptors.request.use(
  async (config) => {
    const sessionId = await AsyncStorage.getItem('session_id');
    if (sessionId) {
      config.headers['Cookie'] = `session_id=${sessionId}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      // Unauthorized - clear session and redirect to login
      await AsyncStorage.removeItem('session_id');
      await AsyncStorage.removeItem('user_data');
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  login: async (username, password) => {
    try {
      const response = await apiClient.post('/web/session/authenticate', {
        jsonrpc: '2.0',
        params: {
          db: DB_NAME,
          login: username,
          password: password,
        },
      });

      if (response.data && response.data.result) {
        const { uid, session_id, name, company_id, partner_id } = response.data.result;

        if (uid) {
          // Store session data only if session_id exists
          if (session_id) {
            await AsyncStorage.setItem('session_id', session_id);
          }

          await AsyncStorage.setItem('user_data', JSON.stringify({
            uid,
            name,
            company_id,
            partner_id,
          }));

          return { success: true, data: response.data.result };
        }
      }

      return { success: false, error: 'Invalid credentials' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message || 'Login failed' };
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/web/session/destroy');
      await AsyncStorage.removeItem('session_id');
      await AsyncStorage.removeItem('user_data');
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: error.message };
    }
  },

  getSessionInfo: async () => {
    try {
      const response = await apiClient.post('/web/session/get_session_info');
      return { success: true, data: response.data.result };
    } catch (error) {
      console.error('Get session error:', error);
      return { success: false, error: error.message };
    }
  },
};

// Attendance APIs
export const attendanceAPI = {
  getStatus: async () => {
    try {
      const response = await apiClient.get('/kendrio/swagger/hr.attendance/status');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get attendance status error:', error);
      return { success: false, error: error.message };
    }
  },

  clockInOut: async (latitude, longitude, actionType) => {
    try {
      const response = await apiClient.post('/kendrio/swagger/hr.attendance/action_attendance', {
        latitude,
        longitude,
        action_type: actionType, // 'check_in' or 'check_out'
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Clock in/out error:', error);
      return { success: false, error: error.message };
    }
  },

  getMonthlySummary: async (year, month) => {
    try {
      const response = await apiClient.get('/kendrio/swagger/hr.attendance/monthly_summary', {
        params: { year, month },
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get monthly summary error:', error);
      return { success: false, error: error.message };
    }
  },

  getHistory: async (limit = 50, offset = 0) => {
    try {
      const response = await apiClient.get('/kendrio/swagger/hr.attendance', {
        params: { limit, offset },
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get attendance history error:', error);
      return { success: false, error: error.message };
    }
  },
};

// Employee APIs
export const employeeAPI = {
  getMe: async () => {
    try {
      const response = await apiClient.get('/kendrio/swagger/hr.employee/me');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get employee info error:', error);
      return { success: false, error: error.message };
    }
  },

  getAll: async (search = '') => {
    try {
      const response = await apiClient.get('/kendrio/swagger/hr.employee', {
        params: { search },
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get employees error:', error);
      return { success: false, error: error.message };
    }
  },

  uploadDocument: async (fileName, fileData, resModel, resId) => {
    try {
      const response = await apiClient.post('/kendrio/swagger/ir.attachment/upload', {
        name: fileName,
        datas: fileData, // base64 encoded
        res_model: resModel,
        res_id: resId,
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Upload document error:', error);
      return { success: false, error: error.message };
    }
  },
};

// Leave APIs
export const leaveAPI = {
  getBalances: async () => {
    try {
      const response = await apiClient.get('/kendrio/swagger/hr.leave.allocation');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get leave balances error:', error);
      return { success: false, error: error.message };
    }
  },

  apply: async (leaveTypeId, dateFrom, dateTo, reason) => {
    try {
      const response = await apiClient.post('/kendrio/swagger/hr.leave/create', {
        holiday_status_id: leaveTypeId,
        request_date_from: dateFrom,
        request_date_to: dateTo,
        name: reason,
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Apply leave error:', error);
      return { success: false, error: error.message };
    }
  },

  getHistory: async () => {
    try {
      const response = await apiClient.get('/kendrio/swagger/hr.leave');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get leave history error:', error);
      return { success: false, error: error.message };
    }
  },
};

// Task APIs
export const taskAPI = {
  getAll: async () => {
    try {
      const response = await apiClient.get('/kendrio/swagger/project.task');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get tasks error:', error);
      return { success: false, error: error.message };
    }
  },

  create: async (name, projectId = null, description = '') => {
    try {
      const response = await apiClient.post('/kendrio/swagger/project.task/create', {
        name,
        project_id: projectId,
        description,
        is_private: !projectId, // Private if no project
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Create task error:', error);
      return { success: false, error: error.message };
    }
  },

  update: async (taskId, updates) => {
    try {
      const response = await apiClient.put(`/kendrio/swagger/project.task/${taskId}/write`, updates);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Update task error:', error);
      return { success: false, error: error.message };
    }
  },
};

// Project APIs
export const projectAPI = {
  getAll: async () => {
    try {
      const response = await apiClient.get('/kendrio/swagger/project.project');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get projects error:', error);
      return { success: false, error: error.message };
    }
  },

  getTasks: async (projectId) => {
    try {
      const response = await apiClient.get('/kendrio/swagger/project.task', {
        params: { project_id: projectId },
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get project tasks error:', error);
      return { success: false, error: error.message };
    }
  },

  create: async (name, description = '') => {
    try {
      const response = await apiClient.post('/kendrio/swagger/project.project/create', {
        name,
        description,
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Create project error:', error);
      return { success: false, error: error.message };
    }
  },
};

// Timesheet APIs
export const timesheetAPI = {
  getAll: async (startDate, endDate) => {
    try {
      const response = await apiClient.get('/kendrio/swagger/account.analytic.line', {
        params: { start_date: startDate, end_date: endDate },
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Get timesheets error:', error);
      return { success: false, error: error.message };
    }
  },

  create: async (projectId, taskId, description, hours, date) => {
    try {
      const response = await apiClient.post('/kendrio/swagger/account.analytic.line/create', {
        project_id: projectId,
        task_id: taskId,
        name: description,
        unit_amount: hours,
        date: date,
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Create timesheet error:', error);
      return { success: false, error: error.message };
    }
  },
};

export default apiClient;
