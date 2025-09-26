#!/bin/sh
nohup npx ts-node ./src/app.ts >> log`date +%Y-%m-%d`.txt &

