# Pipe Manager - Система управления трубами

Веб-приложение для управления данными о трубах и их объединения в пакеты.

## Установка и запуск

Самый простой способ - использовать Docker Compose для запуска всех сервисов:

1. Установите Docker с оффициального сайта
2. Перейдите в корневую директорию проекта:
```bash
cd PipeManager
```

3. Запустите все сервисы:
```bash
docker-compose up --build
```

Приложение будет доступно:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080
- **Database**: localhost:5432
- **Swagger**: http://localhost:8080/swagger/index.html


### Вариант 2: Локальный запуск

#### 1. Настройка базы данных

1. Установите PostgreSQL
2. Создайте базу данных:
```sql
CREATE DATABASE pipe_manager;
```

3. Обновите строку подключения в файле `PipeManager/appsettings.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=pipe_manager;Username=postgres;Password=YOUR_PASSWORD"
}
```

### 2. Запуск backend

```bash
cd PipeManager/PipeManager
dotnet restore
dotnet run
```

Backend будет доступен по адресу: `https://localhost:8080`

### 3. Установка и запуск React frontend

Откройте новый терминал:

```bash
cd PipeManager/PipeManager/ClientApp
npm install
npm start
```

Frontend будет доступен по адресу: `http://localhost:3000`


## API Endpoints

### SteelGrade
- `GET /api/SteelGrade` - Получить все марки стали

### Pipe
- `GET /api/Pipe` - Получить все трубы
- `GET /api/Pipe/{id}` - Получить трубу по ID
- `POST /api/Pipe` - Создать новую трубу
- `PUT /api/Pipe/{id}` - Обновить трубу
- `DELETE /api/Pipe/{id}` - Удалить трубу
- `GET /api/Pipe/summary` - Получить итоговые данные

### Package
- `GET /api/Package` - Получить все пакеты
- `GET /api/Package/{id}` - Получить пакет по ID
- `POST /api/Package` - Создать новый пакет
- `PUT /api/Package/{id}` - Обновить пакет
- `DELETE /api/Package/{id}` - Удалить пакет
- `POST /api/Package/{packageId}/pipes/{pipeId}` - Добавить трубу в пакет
- `DELETE /api/Package/{packageId}/pipes/{pipeId}` - Удалить трубу из пакета

## Модели данных

### Pipe (Труба)
- `Id` - Идентификатор
- `Number` - Номер трубы (уникальный)
- `IsGood` - Качество (true - годная, false - брак)
- `SteelGradeId` - Ссылка на марку стали
- `Size` - Размер
- `Weight` - Вес

### Package (Пакет)
- `Id` - Идентификатор
- `Number` - Номер пакета (уникальный)
- `Date` - Дата
- `Pipes` - Список труб в пакете

### SteelGrade (Марка стали)
- `Id` - Идентификатор
- `Name` - Название марки стали

### PackagePipe (Связь пакета с трубой)
- `PackageId` - Идентификатор пакета
- `PipeId` - Идентификатор трубы

