import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { useState } from 'react';
import type { ReservationResponse, WizardMode } from '../../types/reservation';

interface Props {
  mode: WizardMode;
  reservation: ReservationResponse | null;
  onReset: () => void;
}

export default function ConfirmationStep({ mode, reservation, onReset }: Props) {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    if (!reservation?.code) return;
    navigator.clipboard.writeText(reservation.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (mode === 'delete') {
    return (
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <DeleteForeverIcon sx={{ fontSize: 72, color: 'error.main', mb: 2 }} />
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Rezervace zrušena
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Vaše rezervace byla úspěšně zrušena.
        </Typography>
        <Button variant="contained" startIcon={<RestartAltIcon />} onClick={onReset} sx={{ px: 4 }}>
          Zpět na začátek
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ textAlign: 'center', py: 2 }}>
      <CheckCircleOutlinedIcon sx={{ fontSize: 72, color: 'success.main', mb: 1 }} />
      <Typography variant="h5" fontWeight={700} gutterBottom>
        {mode === 'create' ? 'Rezervace vytvořena!' : 'Rezervace upravena!'}
      </Typography>

      {mode === 'create' && reservation && (
        <>
          <Alert severity="warning" sx={{ textAlign: 'left', mb: 3, mt: 1 }}>
            <strong>Uložte si kód rezervace!</strong> Budete ho potřebovat pro správu rezervace.
          </Alert>

          <Paper
            elevation={3}
            sx={{
              p: 3, mb: 3, borderRadius: 3,
              background: 'linear-gradient(135deg, #7c3aed11, #6d28d911)',
              border: '2px dashed',
              borderColor: 'primary.main',
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Váš kód rezervace:
            </Typography>
            <Typography variant="h4" fontWeight={700} letterSpacing={4} color="primary.main">
              {reservation.code}
            </Typography>
            <Button
              startIcon={<ContentCopyIcon />}
              onClick={copyCode}
              size="small"
              sx={{ mt: 1 }}
              color={copied ? 'success' : 'primary'}
            >
              {copied ? 'Zkopírováno!' : 'Kopírovat kód'}
            </Button>
          </Paper>
        </>
      )}

      {reservation && (
        <Paper elevation={1} sx={{ p: 2, mb: 3, borderRadius: 2, textAlign: 'left' }}>
          <Typography variant="subtitle2" color="text.secondary" gutterBottom>Shrnutí rezervace</Typography>
          <Divider sx={{ mb: 1 }} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">Email:</Typography>
              <Typography variant="body2" fontWeight={500}>{reservation.email}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">Telefon:</Typography>
              <Typography variant="body2" fontWeight={500}>{reservation.phone}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">Počet lístků:</Typography>
              <Chip label={reservation.ticketCount} size="small" color="primary" />
            </Box>
          </Box>
        </Paper>
      )}

      <Button variant="contained" startIcon={<RestartAltIcon />} onClick={onReset} sx={{ px: 4 }}>
        Zpět na začátek
      </Button>
    </Box>
  );
}
