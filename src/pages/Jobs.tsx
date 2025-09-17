import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Chip,
  Alert,
  Paper,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Job } from '../types/index.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import api from '../services/api.ts';

const Jobs: React.FC = () => {
  const { user } = useAuth();
  const [allJobs, setAllJobs] = useState<Job[]>([]); // Все загруженные вакансии
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]); // Отфильтрованные вакансии
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    location: '',
    type: '',
  });
  const [searchInput, setSearchInput] = useState(''); // Отдельное состояние для поля ввода
  
  
  const navigate = useNavigate();

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      // Загружаем все вакансии сразу для локального поиска
      const response = await api.get('/jobs?limit=1000');
      setAllJobs(response.data.jobs);
    } catch (err: any) {
      setError('Ошибка загрузки вакансий');
    } finally {
      setLoading(false);
    }
  }, []);

  // Локальная фильтрация вакансий
  const filterJobs = useCallback(() => {
    let filtered = [...allJobs];

    // Фильтр по поиску
    if (searchInput.trim()) {
      const searchTerm = searchInput.toLowerCase().trim();
      filtered = filtered.filter(job => 
        job.title.toLowerCase().includes(searchTerm) ||
        job.description.toLowerCase().includes(searchTerm) ||
        job.company.toLowerCase().includes(searchTerm)
      );
    }

    // Фильтр по категории
    if (filters.category) {
      filtered = filtered.filter(job => job.category === filters.category);
    }

    // Фильтр по местоположению
    if (filters.location) {
      filtered = filtered.filter(job => 
        job.location?.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Фильтр по типу работы
    if (filters.type) {
      filtered = filtered.filter(job => job.type === filters.type);
    }

    setFilteredJobs(filtered);
    
    // Обновляем пагинацию
    const jobsPerPage = 12;
    setTotalPages(Math.ceil(filtered.length / jobsPerPage));
    setPage(1); // Сбрасываем на первую страницу при фильтрации
  }, [allJobs, searchInput, filters.category, filters.location, filters.type]);

  // Применяем фильтры при изменении данных или фильтров
  useEffect(() => {
    filterJobs();
  }, [filterJobs]);

  // Загружаем данные только один раз при монтировании
  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = useCallback((field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setPage(1);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
  }, []);


  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  // Проверяем доступ - соискатели и работодатели могут просматривать вакансии
  if (user && user.role !== 'job_seeker' && user.role !== 'employer') {
    return (
      <Alert severity="error">
        У вас нет доступа к просмотру вакансий
      </Alert>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Typography>Загрузка...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Вакансии
      </Typography>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              id="job-search-input"
              name="search"
              label="Поиск"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Название или описание"
              autoComplete="off"
              inputProps={{
                'aria-label': 'Поиск вакансий по названию или описанию'
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              id="job-location-input"
              name="location"
              label="Местоположение"
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              placeholder="Город"
              autoComplete="off"
              inputProps={{
                'aria-label': 'Поиск вакансий по местоположению'
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel id="category-label">Категория</InputLabel>
              <Select
                labelId="category-label"
                id="job-category-select"
                name="category"
                value={filters.category}
                label="Категория"
                onChange={(e) => handleFilterChange('category', e.target.value)}
              >
                <MenuItem value="">Все категории</MenuItem>
                <MenuItem value="IT">IT</MenuItem>
                <MenuItem value="Marketing">Маркетинг</MenuItem>
                <MenuItem value="Sales">Продажи</MenuItem>
                <MenuItem value="Finance">Финансы</MenuItem>
                <MenuItem value="HR">HR</MenuItem>
                <MenuItem value="Other">Другое</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel id="job-type-label">Тип работы</InputLabel>
              <Select
                labelId="job-type-label"
                id="job-type-select"
                name="type"
                value={filters.type}
                label="Тип работы"
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                <MenuItem value="">Все типы</MenuItem>
                <MenuItem value="full-time">Полная занятость</MenuItem>
                <MenuItem value="part-time">Частичная занятость</MenuItem>
                <MenuItem value="contract">Контракт</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Jobs Grid */}
      <Grid container spacing={3}>
        {filteredJobs.slice((page - 1) * 12, page * 12).map((job) => (
          <Grid item xs={12} sm={6} md={4} key={job.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" component="h2" gutterBottom>
                  {job.title}
                </Typography>
                <Typography variant="subtitle1" color="primary" gutterBottom>
                  {job.company}
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  {job.description.length > 150
                    ? `${job.description.substring(0, 150)}...`
                    : job.description}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {job.location && (
                    <Chip label={job.location} size="small" variant="outlined" />
                  )}
                  {job.type && (
                    <Chip label={job.type} size="small" variant="outlined" />
                  )}
                  {job.category && (
                    <Chip label={job.category} size="small" variant="outlined" />
                  )}
                </Box>
                <Typography variant="caption" color="text.secondary">
                  Опубликовано: {formatDate(job.created_at)}
                </Typography>
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  onClick={() => navigate(`/jobs/${job.id}`)}
                >
                  Подробнее
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, newPage) => setPage(newPage)}
            color="primary"
          />
        </Box>
      )}

      {filteredJobs.length === 0 && !loading && (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="h6" color="text.secondary">
            Вакансии не найдены
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default Jobs;

