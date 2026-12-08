import { Routes, Route } from 'react-router-dom'
import Home from './pages/home/Home'
import CreateExercise from './pages/exercise/CreateExercise'
import ExerciseList from './pages/exercise/ExerciseList'
import NotFound from './components/NotFound'
import PersonList from './pages/person/PersonList'
import CreatePerson from './pages/person/CreatePerson'
import Login from './pages/login/Login'
import ProtectedRoute from './components/ProtectedRoute'
import ProgramList from './pages/program/ProgramList'
import ProgramAssignments from './pages/program/ProgramAssignments'
import CreateProgram from './pages/program/CreateProgram'
import CommissionList from './pages/commission/CommisionList'
import StudentDetail from './pages/commission/StudentDetail'
import EvaluateProgram from './pages/commission/EvaluateProgram'
import PatientProgramList from './pages/patient/PatientProgramList'
import PatientProgramDetail from './pages/patient/PatientProgramDetail'
import PatientSession from './pages/patient/PatientSession'
import RequireRole from './components/RequireRole'

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Home />} />

                <Route path="/exercises" element={<ExerciseList />} />

                <Route element={<RequireRole roles={['admin']} />}>
                    <Route path="/exercises/new" element={<CreateExercise />} />
                    <Route path="/exercises/:id/edit" element={<CreateExercise />} />
                    <Route path="/persons" element={<PersonList />} />
                    <Route path="/persons/new" element={<CreatePerson />} />
                    <Route path="/persons/:id/edit" element={<CreatePerson />} />
                </Route>

                <Route element={<RequireRole roles={['admin', 'docente']} />}>
                    <Route path="/commisions" element={<CommissionList />} />
                    <Route path="/commissions/:commissionId/student/:studentId" element={<StudentDetail />} />
                </Route>

                <Route element={<RequireRole roles={['admin', 'docente']} />}>
                    <Route path="/commissions/:commissionId/student/:studentId/evaluate/:programId" element={<EvaluateProgram />} />
                    <Route path="/programs/:id/evaluate" element={<EvaluateProgram />} />
                </Route>

                <Route path="/programs" element={<ProgramList />} />
                <Route element={<RequireRole roles={['admin', 'docente', 'estudiante']} />}>
                    <Route path="/programs/new" element={<CreateProgram />} />
                    <Route path="/programs/:id/edit" element={<CreateProgram />} />
                </Route>
                <Route element={<RequireRole roles={['estudiante']} />}>
                    <Route path="/programs/:id/assign" element={<ProgramAssignments />} />
                </Route>


                <Route path="/patient-programs" element={<PatientProgramList />} />
                <Route path="/patient-programs/:id" element={<PatientProgramDetail />} />
                <Route path="/patient-programs/:id/session" element={<PatientSession />} />


                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    )
}

export default App;