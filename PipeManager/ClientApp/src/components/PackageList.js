import React, { useState, useEffect } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Alert,
  Grid,
  Box,
  Chip,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Add as AddIcon,
  Remove,
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { packageService, pipeService } from '../services/api';

function PackageList() {
  const [packages, setPackages] = useState([]);
  const [availablePipes, setAvailablePipes] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [openPipeDialog, setOpenPipeDialog] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [formData, setFormData] = useState({
    number: '',
    date: dayjs(),
  });
  const [selectedPipeForAdd, setSelectedPipeForAdd] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadData();
    loadAvailablePipes();
  }, []);

  const loadData = async () => {
    try {
      const response = await packageService.getAll();
      setPackages(response.data);
    } catch (error) {
      console.error('Error loading packages:', error);
    }
  };

  const loadAvailablePipes = async () => {
    try {
      const response = await pipeService.getAll();
      setAvailablePipes(response.data.filter(p => !p.isInPackage));
    } catch (error) {
      console.error('Error loading pipes:', error);
    }
  };

  const handleOpenDialog = (pkg = null) => {
    if (pkg) {
      setEditingPackage(pkg);
      setFormData({
        number: pkg.number,
        date: dayjs(pkg.date),
      });
    } else {
      setEditingPackage(null);
      setFormData({
        number: '',
        date: dayjs(),
      });
    }
    setErrors({});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingPackage(null);
    setFormData({
      number: '',
      date: dayjs(),
    });
    setErrors({});
  };

  const handleOpenPipeDialog = (pkg) => {
    setSelectedPackage(pkg);
    setSelectedPipeForAdd('');
    setOpenPipeDialog(true);
    loadAvailablePipes();
  };

  const handleClosePipeDialog = () => {
    setOpenPipeDialog(false);
    setSelectedPackage(null);
    setSelectedPipeForAdd('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.number.trim()) {
      newErrors.number = 'Номер обязателен';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      const data = {
        ...formData,
        date: formData.date.toISOString(),
      };

      if (editingPackage) {
        await packageService.update(editingPackage.id, data);
      } else {
        await packageService.create(data);
      }

      handleCloseDialog();
      loadData();
      loadAvailablePipes();
    } catch (error) {
      alert(error.response?.data || 'Ошибка при сохранении');
    }
  };

  const handleDelete = async (pkg) => {
    if (window.confirm(`Удалить пакет ${pkg.number}?`)) {
      try {
        await packageService.delete(pkg.id);
        loadData();
        loadAvailablePipes();
      } catch (error) {
        alert(error.response?.data || 'Ошибка при удалении');
      }
    }
  };

  const handleAddPipe = async () => {
    if (!selectedPipeForAdd) {
      alert('Выберите трубу');
      return;
    }

    try {
      await packageService.addPipe(selectedPackage.id, selectedPipeForAdd);
      handleClosePipeDialog();
      loadData();
      loadAvailablePipes();
    } catch (error) {
      alert(error.response?.data || 'Ошибка при добавлении трубы');
    }
  };

  const handleRemovePipe = async (pkg, pipeId) => {
    if (window.confirm('Удалить трубу из пакета?')) {
      try {
        await packageService.removePipe(pkg.id, pipeId);
        loadData();
        loadAvailablePipes();
      } catch (error) {
        alert(error.response?.data || 'Ошибка при удалении трубы');
      }
    }
  };

  return (
    <div>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Добавить пакет
        </Button>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>№</TableCell>
              <TableCell>Номер пакета</TableCell>
              <TableCell>Дата</TableCell>
              <TableCell>Количество труб</TableCell>
              <TableCell>Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {packages.map((pkg) => (
              <TableRow key={pkg.id}>
                <TableCell>{pkg.id}</TableCell>
                <TableCell>{pkg.number}</TableCell>
                <TableCell>
                  {new Date(pkg.date).toLocaleDateString('ru-RU')}
                </TableCell>
                <TableCell>{pkg.pipes.length}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    startIcon={<Edit />}
                    onClick={() => handleOpenDialog(pkg)}
                  >
                    Редактировать
                  </Button>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenPipeDialog(pkg)}
                  >
                    Добавить трубу
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<Delete />}
                    onClick={() => handleDelete(pkg)}
                  >
                    Удалить
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingPackage ? 'Редактировать пакет' : 'Добавить пакет'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Номер пакета"
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                error={!!errors.number}
                helperText={errors.number}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  label="Дата"
                  value={formData.date}
                  onChange={(newValue) => setFormData({ ...formData, date: newValue })}
                  renderInput={(params) => <TextField {...params} fullWidth required />}
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Отмена</Button>
          <Button onClick={handleSave} variant="contained">
            Сохранить
          </Button>
        </DialogActions>
      </Dialog>

      {selectedPackage && (
        <Dialog open={openPipeDialog} onClose={handleClosePipeDialog} maxWidth="md" fullWidth>
          <DialogTitle>Трубы в пакете {selectedPackage.number}</DialogTitle>
          <DialogContent>
            <Box sx={{ mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Добавить трубу в пакет
              </Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={8}>
                  <TextField
                    select
                    fullWidth
                    label="Выберите трубу"
                    value={selectedPipeForAdd}
                    onChange={(e) => setSelectedPipeForAdd(e.target.value)}
                    SelectProps={{
                      native: true,
                    }}
                  >
                    <option value=""></option>
                    {availablePipes.map((pipe) => (
                      <option key={pipe.id} value={pipe.id}>
                        {pipe.number} - {pipe.steelGradeName} (Размер: {pipe.size}, Вес: {pipe.weight} кг)
                      </option>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<AddIcon />}
                    onClick={handleAddPipe}
                  >
                    Добавить
                  </Button>
                </Grid>
              </Grid>
            </Box>

            <Typography variant="h6" gutterBottom>
              Трубы в пакете ({selectedPackage.pipes.length})
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>№</TableCell>
                    <TableCell>Номер трубы</TableCell>
                    <TableCell>Качество</TableCell>
                    <TableCell>Марка стали</TableCell>
                    <TableCell>Размер</TableCell>
                    <TableCell>Вес (кг)</TableCell>
                    <TableCell>Действия</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedPackage.pipes.map((pipe) => (
                    <TableRow key={pipe.id}>
                      <TableCell>{pipe.id}</TableCell>
                      <TableCell>{pipe.number}</TableCell>
                      <TableCell>
                        {pipe.isGood ? (
                          <Chip label="Годная" color="success" size="small" />
                        ) : (
                          <Chip label="Брак" color="error" size="small" />
                        )}
                      </TableCell>
                      <TableCell>{pipe.steelGradeName}</TableCell>
                      <TableCell>{pipe.size}</TableCell>
                      <TableCell>{pipe.weight}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          color="error"
                          startIcon={<Remove />}
                          onClick={() => handleRemovePipe(selectedPackage, pipe.id)}
                        >
                          Удалить
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {selectedPackage.pipes.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Typography variant="body2" color="text.secondary">
                          Нет труб в пакете
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClosePipeDialog}>Закрыть</Button>
          </DialogActions>
        </Dialog>
      )}
    </div>
  );
}

export default PackageList;


