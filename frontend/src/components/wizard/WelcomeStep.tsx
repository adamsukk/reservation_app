import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EventSeatIcon from '@mui/icons-material/EventSeat';
import SearchIcon from '@mui/icons-material/Search';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import { useState } from 'react';
import type { EventConfig } from '../../types/reservation';

interface Props {
  eventConfig: EventConfig | null;
  loading: boolean;
  onNewReservation: () => void;
  onFindReservation: (code: string) => Promise<void>;
  findError: string;
}

export default function WelcomeStep({ eventConfig, loading, onNewReservation, onFindReservation, findError }: Props) {
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [code, setCode] = useState('');
  const [searching, setSearching] = useState(false);

  const handleFind = async () => {
    if (!code.trim()) return;
    setSearching(true);
    await onFindReservation(code.trim().toUpperCase());
    setSearching(false);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('cs-CZ', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <Box sx={{ textAlign: 'center', py: 2 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom color="primary">
        Vítejte!
      </Typography>

      {loading ? (
        <CircularProgress sx={{ my: 3 }} />
      ) : eventConfig ? (
        <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, #7c3aed22, #6d28d922)' }}>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            {eventConfig.eventName}
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap', mt: 1 }}>
            <Chip
              icon={<CalendarMonthIcon />}
              label={formatDate(eventConfig.eventDate)}
              variant="filled"
              sx={{ bgcolor: '#7c3aed', color: '#fff', '& .MuiChip-icon': { color: '#fff' } }}
            />
            <Chip
              icon={<EventSeatIcon />}
              label={`Volná místa: ${eventConfig.availableSeats} / ${eventConfig.totalSeats}`}
              color={eventConfig.availableSeats > 0 ? 'success' : 'error'}
              variant="outlined"
            />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Max. {eventConfig.maxTicketsPerReservation} lístků na jednu rezervaci
          </Typography>
        </Paper>
      ) : null}

      <Button
        variant="contained"
        size="large"
        startIcon={<AddCircleOutlinedIcon />}
        onClick={onNewReservation}
        disabled={eventConfig?.availableSeats === 0}
        sx={{ mb: 3, px: 5, py: 1.5, borderRadius: 3, fontSize: '1rem' }}
      >
        Nová rezervace
      </Button>

      {eventConfig?.availableSeats === 0 && (
        <Typography color="error" variant="body2" sx={{ mb: 2 }}>
          Kapacita události je plně obsazena.
        </Typography>
      )}

      <Divider sx={{ my: 2 }}>
        <Typography variant="body2" color="text.secondary">nebo</Typography>
      </Divider>

      {!showCodeInput ? (
        <Button
          variant="outlined"
          size="large"
          startIcon={<SearchIcon />}
          onClick={() => setShowCodeInput(true)}
          sx={{ px: 4, py: 1.5, borderRadius: 3 }}
        >
          Spravovat rezervaci
        </Button>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mt: 1 }}>
          <Typography variant="body1" color="text.secondary">
            Zadejte kód rezervace (např. ABC-123456):
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, width: '100%', maxWidth: 400 }}>
            <TextField
              fullWidth
              label="Kód rezervace"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleFind()}
              error={!!findError}
              helperText={findError}
              inputProps={{ maxLength: 10, style: { letterSpacing: 2, fontWeight: 600 } }}
              placeholder="ABC-123456"
            />
            <Button
              variant="contained"
              onClick={handleFind}
              disabled={searching || !code.trim()}
              sx={{ minWidth: 100 }}
            >
              {searching ? <CircularProgress size={20} /> : 'Najít'}
            </Button>
          </Box>
          <Button size="small" onClick={() => { setShowCodeInput(false); setCode(''); }}>
            Zrušit
          </Button>
        </Box>
      )}
    </Box>
  );
}
