# Code Harbor in a small image: one program, and Git to read commits with.
FROM --platform=$BUILDPLATFORM golang:1.24-alpine AS build
WORKDIR /src
COPY go.mod embed.go package.json LICENSE ./
COPY native ./native
COPY server ./server
COPY web ./web
ARG TARGETOS TARGETARCH
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -trimpath -ldflags "-s -w" -o /code-harbor ./server

FROM alpine:3
# A mounted project belongs to another user, which Git refuses unless told otherwise.
RUN apk add --no-cache git && git config --system --add safe.directory '*'
COPY --from=build /code-harbor /usr/local/bin/code-harbor
WORKDIR /project
# Inside a container the map has to answer on every interface. Publish the port to
# 127.0.0.1 only, as in the README, so that no other computer can reach it.
ENV CODE_HARBOR_HOST=0.0.0.0 CODE_HARBOR_PORT=7070
EXPOSE 7070
USER 1000:1000
ENTRYPOINT ["code-harbor"]
CMD ["/project"]
