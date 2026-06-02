#!/bin/bash

source ./backend/.venv/bin/activate

(cd backend && fastapi dev) &
(cd notelane && npm start -- --open)
