import {
  Box,
  Container,
  Paper,
  Step,
  StepLabel,
  Stepper,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import {
  createReservation,
  deleteReservation,
  getEventConfig,
  getReservation,
  updateReservation,
} from './api/reservationApi';
import WelcomeStep from './components/wizard/WelcomeStep';
import ReservationFormStep from './components/wizard/ReservationFormStep';
import ConfirmationStep from './components/wizard/ConfirmationStep';
import type {
  EventConfig,
  ReservationFormData,
  ReservationResponse,
  WizardMode,
  WizardStep,
} from './types/reservation';

const theme = createTheme({
  palette: {
    primary: { main: '#7c3aed' },
    secondary: { main: '#6d28d9' },
    background: { default: '#2e1065' },
  },
  shape: { borderRadius: 12 },
  typography: { fontFamily: '"Inter", "Roboto", sans-serif' },
});

const STEPS = ['Uvítání', 'Zadání rezervace', 'Potvrzení'];

export default function App() {
  const [step, setStep] = useState<WizardStep>('welcome');
  const [mode, setMode] = useState<WizardMode>('create');
  const [eventConfig, setEventConfig] = useState<EventConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [currentReservation, setCurrentReservation] = useState<ReservationResponse | null>(null);
  const [resultReservation, setResultReservation] = useState<ReservationResponse | null>(null);
  const [findError, setFindError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getEventConfig()
      .then(setEventConfig)
      .finally(() => setConfigLoading(false));
  }, []);

  const refreshConfig = () => {
    getEventConfig().then(setEventConfig).catch(() => {});
  };

  const stepIndex = step === 'welcome' ? 0 : step === 'form' ? 1 : 2;

  const handleNewReservation = () => {
    setMode('create');
    setCurrentReservation(null);
    setSubmitError('');
    setStep('form');
  };

  const handleFindReservation = async (code: string) => {
    setFindError('');
    try {
      const res = await getReservation(code);
      setCurrentReservation(res);
      setMode('edit');
      setSubmitError('');
      setStep('form');
    } catch {
      setFindError('Rezervace s tímto kódem nebyla nalezena.');
    }
  };

  const handleFormSubmit = async (data: ReservationFormData) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      if (mode === 'create') {
        const res = await createReservation(data);
        setResultReservation(res);
        refreshConfig();
        setStep('confirmation');
      } else if (mode === 'edit' && currentReservation) {
        const res = await updateReservation(currentReservation.code, data);
        setResultReservation(res);
        refreshConfig();
        setStep('confirmation');
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Nastala chyba. Zkuste to prosím znovu.';
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!currentReservation) return;
    setSubmitting(true);
    try {
      await deleteReservation(currentReservation.code);
      setMode('delete');
      setResultReservation(null);
      refreshConfig();
      setStep('confirmation');
    } catch {
      setSubmitError('Nepodařilo se zrušit rezervaci.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep('welcome');
    setMode('create');
    setCurrentReservation(null);
    setResultReservation(null);
    setFindError('');
    setSubmitError('');
    refreshConfig();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #6d28d9 0%, #2e1065 100%)',
          display: 'flex',
          alignItems: 'center',
          py: 4,
        }}
      >
        <Container maxWidth="sm">
          <Paper elevation={6} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 4 }}>
            <Typography
              variant="h6"
              align="center"
              color="text.secondary"
              sx={{ mb: 3, fontStyle: 'italic' }}
            >
              Rezervační systém
            </Typography>

            <Stepper activeStep={stepIndex} alternativeLabel sx={{ mb: 4 }}>
              {STEPS.map(label => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {step === 'welcome' && (
              <WelcomeStep
                eventConfig={eventConfig}
                loading={configLoading}
                onNewReservation={handleNewReservation}
                onFindReservation={handleFindReservation}
                findError={findError}
              />
            )}

            {step === 'form' && (
              <ReservationFormStep
                mode={mode}
                initialData={currentReservation ?? undefined}
                eventConfig={eventConfig}
                submitting={submitting}
                error={submitError}
                onBack={() => { setStep('welcome'); setSubmitError(''); }}
                onSubmit={handleFormSubmit}
                onDelete={mode === 'edit' ? handleDelete : undefined}
              />
            )}

            {step === 'confirmation' && (
              <ConfirmationStep
                mode={mode}
                reservation={resultReservation}
                onReset={handleReset}
              />
            )}
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
