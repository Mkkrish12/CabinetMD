import { Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { useAppStore } from '@/store/useAppStore'
import { Onboarding } from '@/pages/Onboarding'
import { Home } from '@/pages/Home'
import { Cabinet } from '@/pages/Cabinet'
import { MedicationDetail } from '@/pages/MedicationDetail'
import { AddMedication } from '@/pages/AddMedication'
import { Safety } from '@/pages/Safety'
import { Reminders } from '@/pages/Reminders'
import { Travel } from '@/pages/Travel'

export default function App() {
  const onboardingDone = useAppStore((s) => s.onboardingDone)

  if (!onboardingDone) {
    return <Onboarding />
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Home />} />
        <Route path="/cabinet" element={<Cabinet />} />
        <Route path="/cabinet/:id" element={<MedicationDetail />} />
        <Route path="/add" element={<AddMedication />} />
        <Route path="/safety" element={<Safety />} />
        <Route path="/reminders" element={<Reminders />} />
        <Route path="/travel" element={<Travel />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  )
}
