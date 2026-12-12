import { authHttp } from './auth';
import type { CreatorFilters } from '../shared/types';
export const DEFAULT_FILTERS: CreatorFilters = {q:'',categories:[],platforms:[],verifiedOnly:false,sort:'relevance',page:1};
export async function checkUsernameAvailable(username: string): Promise<boolean> {
 return (await authHttp<{available:boolean}>(`/creators/username-available?u=${encodeURIComponent(username)}`)).available;
}
