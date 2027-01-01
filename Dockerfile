# Code Harbor with everything it needs: Node.js and Git.
FROM node:24-alpine
# A mounted project belongs to another user, which Git refuses unless told otherwise.
RUN apk add --no-cache git && git config --system --add safe.directory '*' && mkdir /project
WORKDIR /app
COPY package.json start.cjs live.cjs playback.cjs ./
COPY dist ./dist
# Inside a container the map has to answer on every interface. Publish the port to
# 127.0.0.1 only, as in the README, so that no other computer can reach it.
ENV CODE_HARBOR_HOST=0.0.0.0 CODE_HARBOR_PORT=7070
EXPOSE 7070
USER node
ENTRYPOINT ["node", "/app/start.cjs"]
CMD ["/project"]
