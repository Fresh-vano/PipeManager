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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  Grid,
  Typography,
  Alert,
  Box,
} from '@mui/material';
import { Add, Edit, Delete, Filter } from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { pipeService, steelGradeService } from '../services/api';

function PipeList() {
  const [pipes, setPipes] = useState([]);
  const [steelGrades, setSteelGrades] = useState([]);
  const [summary, setSummary] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPipe, setEditingPipe] = useState(null);
  const [filterNumber, setFilterNumber] = useState('');
  const [filterQuality, setFilterQuality] = useState('all');
  const [formData, setFormData] = useState({
    number: '',
    isGood: true,
    steelGradeId: '',
    size: '',
    weight: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadData();
    loadSteelGrades();
    loadSummary();
  }, [filterNumber, filterQuality]);

  const loadData = async () => {
    try {
      const params = {};
      if (filterNumber) params.filter = filterNumber;
      if (filterQuality !== 'all') params.isGood = filterQuality === 'good';

      const response = await pipeService.getAll(params);
      setPipes(response.data);
      loadSummary(params);
    } catch (error) {
      console.error('Error loading pipes:', error);
    }
  };

  const loadSteelGrades = async () => {
    try {
      const response = await steelGradeService.getAll();
      setSteelGrades(response.data);
    } catch (error) {
      console.error('Error loading steel grades:', error);
    }
  };

  const loadSummary = async (params = {}) => {
    try {
      const response = await pipeService.getSummary(params);
      setSummary(response.data);
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };

  const handleOpenDialog = (pipe = null) => {
    if (pipe) {
      setEditingPipe(pipe);
      setFormData({
        number: pipe.number,
        isGood: pipe.isGood,
        steelGradeId: pipe.steelGradeId,
        size: pipe.size.toString(),
        weight: pipe.weight.toString(),
      });
    } else {
      setEditingPipe(null);
      setFormData({
        number: '',
        isGood: true,
        steelGradeId: '',
        size: '',
        weight: '',
      });
    }
    setErrors({});
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingPipe(null);
    setFormData({
      number: '',
      isGood: true,
      steelGradeId: '',
      size: '',
      weight: '',
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.number.trim()) {
      newErrors.number = 'Номер обязателен';
    }

    if (!formData.steelGradeId) {
      newErrors.steelGradeId = 'Марка стали обязательна';
    }

    if (!formData.size || parseFloat(formData.size) <= 0) {
      newErrors.size = 'Размер должен быть положительным числом';
    }

    if (!formData.weight || parseFloat(formData.weight) <= 0) {
      newErrors.weight = 'Вес должен быть положительным числом';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      const data = {
        ...formData,
        steelGradeId: parseInt(formData.steelGradeId),
        size: parseFloat(formData.size),
        weight: parseFloat(formData.weight),
      };

      if (editingPipe) {
        await pipeService.update(editingPipe.id, data);
      } else {
        await pipeService.create(data);
      }

      handleCloseDialog();
      loadData();
    } catch (error) {
      alert(error.response?.data || 'Ошибка при сохранении');
    }
  };

  const handleDelete = async (pipe) => {
    if (window.confirm(`Удалить трубу ${pipe.number}?`)) {
      try {
        await pipeService.delete(pipe.id);
        loadData();
      } catch (error) {
        alert(error.response?.data || 'Ошибка при удалении');
      }
    }
  };

  return (
    <div>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => handleOpenDialog()}
            >
              Добавить трубу
            </Button>
          </Grid>
          <Grid item>
            <TextField
              label="Фильтр по номеру"
              size="small"
              value={filterNumber}
              onChange={(e) => setFilterNumber(e.target.value)}
              InputProps={{
                endAdornment: <Filter />,
              }}
            />
          </Grid>
          <Grid item>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Качество</InputLabel>
              <Select
                value={filterQuality}
                label="Качество"
                onChange={(e) => setFilterQuality(e.target.value)}
              >
                <MenuItem value="all">Все</MenuItem>
                <MenuItem value="good">Годные</MenuItem>
                <MenuItem value="defect">Брак</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {summary && (
        <Paper sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Итоговые данные
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={3}>
              <Typography variant="body2">Всего труб:</Typography>
              <Typography variant="h6">{summary.totalCount}</Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography variant="body2">Годных:</Typography>
              <Typography variant="h6" color="success.main">
                {summary.goodCount}
              </Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography variant="body2">Брака:</Typography>
              <Typography variant="h6" color="error.main">
                {summary.defectCount}
              </Typography>
            </Grid>
            <Grid item xs={3}>
              <Typography variant="body2">Общий вес (кг):</Typography>
              <Typography variant="h6">
                {summary.totalWeight.toFixed(2)}
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>№</TableCell>
              <TableCell>Номер трубы</TableCell>
              <TableCell>Качество</TableCell>
              <TableCell>Марка стали</TableCell>
              <TableCell>Размер</TableCell>
              <TableCell>Вес (кг)</TableCell>
              <TableCell>В пакете</TableCell>
              <TableCell>Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pipes.map((pipe) => (
              <TableRow key={pipe.id}>
                <TableCell>{pipe.id}</TableCell>
                <TableCell>{pipe.number}</TableCell>
                <TableCell>
                  {pipe.isGood ? (
                    <span style={{ color: 'green' }}>Годная</span>
                  ) : (
                    <span style={{ color: 'red' }}>Брак</span>
                  )}
                </TableCell>
                <TableCell>{pipe.steelGradeName}</TableCell>
                <TableCell>{pipe.size}</TableCell>
                <TableCell>{pipe.weight}</TableCell>
                <TableCell>{pipe.isInPackage ? 'Да' : 'Нет'}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    startIcon={<Edit />}
                    onClick={() => handleOpenDialog(pipe)}
                    disabled={pipe.isInPackage}
                  >
                    Редактировать
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<Delete />}
                    onClick={() => handleDelete(pipe)}
                    disabled={pipe.isInPackage}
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
          {editingPipe ? 'Редактировать трубу' : 'Добавить трубу'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Номер трубы"
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                error={!!errors.number}
                helperText={errors.number}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isGood}
                    onChange={(e) => setFormData({ ...formData, isGood: e.target.checked })}
                  />
                }
                label="Годная (снять для брака)"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth error={!!errors.steelGradeId}>
                <InputLabel>Марка стали</InputLabel>
                <Select
                  value={formData.steelGradeId}
                  onChange={(e) => setFormData({ ...formData, steelGradeId: e.target.value })}
                  label="Марка стали"
                  required
                >
                  {steelGrades.map((grade) => (
                    <MenuItem key={grade.id} value={grade.id}>
                      {grade.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Размер"
                type="number"
                inputProps={{ step: '0.01', min: '0.001' }}
                value={formData.size}
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                error={!!errors.size}
                helperText={errors.size}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Вес (кг)"
                type="number"
                inputProps={{ step: '0.01', min: '0.001' }}
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                error={!!errors.weight}
                helperText={errors.weight}
                required
              />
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
    </div>
  );
}

export default PipeList;


