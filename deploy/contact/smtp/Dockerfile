FROM alpine:3.24
RUN apk add --no-cache ca-certificates postfix opendkim socat
COPY lancer.sh /usr/local/bin/lancer
RUN chmod 755 /usr/local/bin/lancer
ENTRYPOINT ["/usr/local/bin/lancer"]
