# -------- Stage 1: Build the application --------

FROM maven:3.9.9-eclipse-temurin-21 AS builder

WORKDIR /build

# Copy pom and download dependencies first (better caching)

COPY pom.xml .
RUN mvn -B -q -e -DskipTests dependency:go-offline

# Copy source code

COPY src ./src

# Build jar

RUN mvn clean package -DskipTests

# -------- Stage 2: Run the application --------

FROM eclipse-temurin:21-jre-jammy

WORKDIR /app

# Copy jar from builder stage

COPY --from=builder /build/target/turnify-backend-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java","-jar","app.jar"]
