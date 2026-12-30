import { createApp } from 'vue';
import './styles/main.css';
import { logAppError } from '@/core/logger';
import { hydrateLocale } from '@/modules/streetWalk/useWalkAction';
import App from './App.vue';

hydrateLocale();

const app = createApp(App);

app.config.errorHandler = (err, _instance, info) => {
  logAppError('VueErrorHandler', err, info);
};

window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
  logAppError('UnhandledRejection', event.reason);
});

app.mount('#app');
