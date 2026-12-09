# ============================================
# Dockerfile - Backend Spring Boot Groovy
# Multi-stage build for optimized JAR image
# ============================================

# Stage 1: Build
# Build with the project's own Gradle wrapper (Gradle 9.3.0, supported by the
# Spring Boot 4.0 plugin) on a bare JDK image — this keeps the Gradle version
# single-sourced in gradle/wrapper/gradle-wrapper.properties instead of pinning
# a separate (and easily stale) `gradle:*` base image tag.
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
# Copy the wrapper + build scripts first so the Gradle distribution download and
# dependency resolution land in their own cached layer, independent of src/.
COPY gradlew ./
COPY gradle ./gradle
COPY build.gradle settings.gradle ./
RUN chmod +x ./gradlew && ./gradlew dependencies --no-daemon || true
COPY src ./src
RUN ./gradlew bootJar --no-daemon

# Stage 2: Runtime
FROM eclipse-temurin:21-jre-alpine
LABEL maintainer="GUCE CI - Direction des Etudes et du Developpement"
LABEL app.name="guce-ef-backend"
LABEL app.version="1.0.0"

WORKDIR /app

# Security: non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

# Copy artifact
COPY --from=build /app/build/libs/guce-ef-backend-1.0.0.jar app.jar

# Healthcheck
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/guce-ef/actuator/health || exit 1

# JVM options
ENV JAVA_OPTS="-Xms256m -Xmx512m -XX:+UseG1GC -XX:+HeapDumpOnOutOfMemoryError"

# Header inter-applications du portail GUCE (RFC GUCE-009).
# À surcharger par l'environnement cible au runtime — la lib
# `guce-header-layout` télécharge ce fichier au démarrage et
# expose `/api/v1/layout/menus` filtré par rôle.
#   prod    : http://download.prod.guce.gouv.ci/modulesLinksKeycloak.txt
#   uat     : http://download.uat.guce.gouv.ci/modulesLinksKeycloak.txt
#   trn     : http://download.trn.guce.gouv.ci/modulesLinksKeycloak.txt
#   preprod : http://download.preprod.guce.gouv.ci/modulesLinksKeycloak.txt
ENV GUCE_LAYOUT_CATALOG_URL=""

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java ${JAVA_OPTS} -jar app.jar"]
