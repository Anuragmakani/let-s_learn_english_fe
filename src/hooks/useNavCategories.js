import { useLocation } from 'react-router-dom';
import { useAsync } from './index';
import { categoryService } from '../services';

// Visible categories for menus and the footer. Refetched after leaving the admin area,
// where categories may have changed.
export default function useNavCategories() {
  const inAdmin = useLocation().pathname.startsWith('/admin');
  const state = useAsync((signal) => categoryService.list({}, signal), String(inAdmin));
  return state.data?.data || [];
}
