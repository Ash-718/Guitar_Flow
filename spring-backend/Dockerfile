FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
COPY src src
RUN mvn -B -ntp -Dmaven.test.skip=true package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /build/target/guitarflow-api-1.0.0.jar application.jar
ENV BIND_ADDRESS=0.0.0.0
EXPOSE 8030
USER 10001:10001
ENTRYPOINT ["java", "-jar", "application.jar"]
