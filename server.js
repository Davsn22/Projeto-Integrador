const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

const pastaVideos =
    path.join(__dirname, 'videos');

app.get('/api/videos', (req, res) => {

    const arquivos =
        fs.readdirSync(pastaVideos)
            .filter(file =>
                /\.(mp4|mov|webm)$/i.test(file)
            );

    const videos =
        arquivos.map(file => ({

            nome:
                file.replace(/\.[^/.]+$/, ''),

            url:
                `/videos/${encodeURIComponent(file)}`
        }));

    res.json(videos);
});

app.use(
    '/videos',
    express.static(pastaVideos)
);

app.use(
    express.static(__dirname)
);

app.listen(3000, () => {

    console.log(
        'Servidor rodando'
    );

    console.log(
        'http://192.168.205.200:3000/chat.html'
    );
});