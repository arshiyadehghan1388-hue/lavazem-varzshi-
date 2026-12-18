import {defineConfig} from 'vite';
import {createStoreHandler} from './server/store.js';

function configureStore(server){
 server.middlewares.use('/api/store',createStoreHandler());
}

export default defineConfig({
 plugins:[{name:'fitzone-store',configureServer:configureStore,configurePreviewServer:configureStore}],
});
