import { ApplicationWizard } from '../components/ApplicationWizard';
import { fosterWizardSchema } from '../data/fosterWizardSchema';

export function FosterApplicationPage() {
  return <ApplicationWizard schema={fosterWizardSchema} />;
}
