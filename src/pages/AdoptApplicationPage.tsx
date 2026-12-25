import { ApplicationWizard } from '../components/ApplicationWizard';
import { adoptFormSchema } from '../data/adoptForm';

export function AdoptApplicationPage() {
  return <ApplicationWizard schema={adoptFormSchema} />;
}
