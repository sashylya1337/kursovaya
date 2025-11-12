const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { startAPIServer } = require('./api/server');

// Создаем главное окно банковского приложения
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    title: 'Банковская информационная система',
    icon: path.join(__dirname, 'assets/bank-icon.png'),
    show: false // Не показываем окно до полной загрузки
  });

  // Загружаем HTML файл
  const htmlPath = path.join(__dirname, 'index.html');
  mainWindow.loadFile(htmlPath).catch(err => {
    console.error('Ошибка загрузки HTML:', err);
    mainWindow.loadURL('data:text/html,<h1>Ошибка загрузки банковского приложения</h1>');
  });

  // Показываем окно когда готово
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Открываем DevTools в режиме разработки
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

// Запускаем API сервер
startAPIServer();

// Этот метод вызывается когда Electron завершил инициализацию
app.whenReady().then(createWindow);

// Выходим когда все окна закрыты
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});