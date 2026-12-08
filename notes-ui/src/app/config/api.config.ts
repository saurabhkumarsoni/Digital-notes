import { environment } from '../../environments/environment';

export const API_CONFIG = {
  baseUrl: environment.apiUrl,
  endpoints: {
    users: '/api/users',
    notes: '/api/notes',
    folders: '/api/folders',
    tags: '/api/tags',
    attachments: '/api/attachments',
    versions: '/api/versions',
    admin: '/api/admin',
    encryption: '/api/encryption',
    templates: '/api/templates',
    export: '/api/export',
    sharing: '/api/sharing',
    search: '/api/search',
  }
};

export function getApiUrl(endpoint: string): string {
  return `${API_CONFIG.baseUrl}${endpoint}`;
}
