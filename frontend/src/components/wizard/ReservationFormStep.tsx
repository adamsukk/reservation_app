import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Slider,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SendIcon from '@mui/icons-material/Send';
import { useEffect, useState } from 'react';
import type { EventConfig, ReservationFormData, WizardMode } from '../../types/reservation';

interface Props {
  mode: WizardMode;
  initialData?: ReservationFormData;
  eventConfig: EventConfig | null;
  submitting: boolean;
  error: string;
  onBack: () => void;
  onSubmit: (data: ReservationFormData) => Promise<void>;
  onDelete?: () => Promise<void>;
}

interface FormErrors {
  email?: string;
  phone?: string;
  ticketCount?: string;
}

const PHONE_REGEX = /^(\+420\s?)?\d{3}\s?\d{3}\s?\d{3}$/;

export default function ReservationFormStep({
  mode, initialData, eventConfig, submitting, error, onBack, onSubmit, onDelete,
}: Props) {
  const [email, setEmail] = useState(initialData?.email ?? '');
  const [phone, setPhone] = useState(initialData?.phone ?? '');
  const [ticketCount, setTicketCount] = useState(initialData?.ticketCount ?? 1);
  const [errors, setErrors] = useState<FormErrors>({});
  const [deletingConfirm, setDeletingConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setEmail(initialData.email);
      setPhone(initialData.phone);
      setTicketCount(initialData.ticketCount);
    }
  }, [initialData]);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!email) e.email = 'Email je povinný.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Neplatný formát emailu.';
    if (!phone) e.phone = 'Telefon je povinný.';
    else if (!PHONE_REGEX.test(phone)) e.phone = 'Formát: 123 456 789 nebo +420 123 456 789';
    if (ticketCount < 1 || ticketCount > (eventConfig?.maxTicketsPerReservation ?? 10))
      e.ticketCount = `Počet musí být 1–${eventConfig?.maxTicketsPerReservation ?? 10}.`;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await onSubmit({ email, phone, ticketCount });
  };

  const handleDelete = async () => {
    if (!deletingConfirm) { setDeletingConfirm(true); return; }
    setDeleting(true);
    await onDelete?.();
    setDeleting(false);
  };

  const maxTickets = eventConfig?.maxTicketsPerReservation ?? 10;

  return (
    <Box sx={{ py: 1 }}>
      <Typography variant="h6" fontWeight={600} gutterBottom>
        {mode === 'create' ? 'Zadejte údaje rezervace' : 'Upravte rezervaci'}
      </Typography>

      {mode === 'edit' && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Upravujete existující rezervaci. Změny budou uloženy po potvrzení.
        </Alert>
      )}

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TextField
          label="Email"
          type="email"
          fullWidth
          value={email}
          onChange={e => setEmail(e.target.value)}
          error={!!errors.email}
          helperText={errors.email}
          placeholder="vas@email.cz"
          autoComplete="email"
        />

        <TextField
          label="Telefon"
          type="tel"
          fullWidth
          value={phone}
          onChange={e => setPhone(e.target.value)}
          error={!!errors.phone}
          helperText={errors.phone ?? 'Formát: 123 456 789 nebo +420 123 456 789'}
          placeholder="123 456 789"
          autoComplete="tel"
        />

        <Box>
          <Typography gutterBottom>
            Počet lístků: <strong>{ticketCount}</strong>
          </Typography>
          <Slider
            value={ticketCount}
            min={1}
            max={maxTickets}
            step={1}
            marks
            onChange={(_, v) => setTicketCount(v as number)}
            valueLabelDisplay="auto"
            color="primary"
          />
          {errors.ticketCount && (
            <Typography color="error" variant="caption">{errors.ticketCount}</Typography>
          )}
          {eventConfig && (
            <Typography variant="caption" color="text.secondary">
              Volná místa: {eventConfig.availableSeats}
            </Typography>
          )}
        </Box>
      </Box>

      {deletingConfirm && (
        <Box
          sx={{
            mt: 3,
            p: 2,
            borderRadius: 2,
            border: '2px solid',
            borderColor: 'error.main',
            bgcolor: 'error.50',
            background: '#fff5f5',
          }}
        >
          <Typography variant="subtitle1" fontWeight={700} color="error" gutterBottom align="center">
            Opravdu chcete zrušit rezervaci?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }} align="center">
            Tato akce je nevratná. Vaše rezervace bude trvale odstraněna.
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
            <Button
              variant="contained"
              color="error"
              startIcon={deleting ? <CircularProgress size={16} color="inherit" /> : undefined}
              onClick={handleDelete}
              disabled={deleting}
              sx={{ px: 3 }}
            >
              Zrušit rezervaci
            </Button>
            <Button
              variant="outlined"
              onClick={() => setDeletingConfirm(false)}
              disabled={deleting}
            >
              Ponechat
            </Button>
          </Box>
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={onBack} disabled={submitting || deleting}>
          Zpět
        </Button>

        <Box sx={{ display: 'flex', gap: 1 }}>
          {mode === 'edit' && onDelete && !deletingConfirm && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteOutlinedIcon />}
              onClick={() => setDeletingConfirm(true)}
              disabled={submitting}
            >
              Zrušit rezervaci
            </Button>
          )}

          {!deletingConfirm && (
            <Button
              variant="contained"
              endIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
              onClick={handleSubmit}
              disabled={submitting || deleting}
              sx={{ px: 3 }}
            >
              {mode === 'create' ? 'Rezervovat' : 'Uložit změny'}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
