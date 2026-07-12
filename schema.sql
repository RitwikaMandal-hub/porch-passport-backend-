-- ===========================================================
-- Porch & Passport — Azure SQL Database schema
-- Run this against an Azure SQL Database instance (or local
-- SQL Server for testing) to create the production schema.
-- The Node API in DATA_MODE=local uses JSON files instead so
-- you can run the whole project without provisioning Azure SQL.
-- ===========================================================

CREATE TABLE Users (
    UserId          INT IDENTITY(1,1) PRIMARY KEY,
    Name            NVARCHAR(100) NOT NULL,
    Email           NVARCHAR(150) NOT NULL UNIQUE,
    Interests       NVARCHAR(MAX),      -- JSON array of interest tags
    CreatedAt       DATETIME2 DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Hosts (
    HostId          INT IDENTITY(1,1) PRIMARY KEY,
    Name            NVARCHAR(100) NOT NULL,
    Region          NVARCHAR(150) NOT NULL,
    Bio             NVARCHAR(MAX),
    Verified        BIT DEFAULT 0,
    AppliedAt       DATETIME2 DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Experiences (
    ExperienceId    INT IDENTITY(1,1) PRIMARY KEY,
    HostId          INT NOT NULL FOREIGN KEY REFERENCES Hosts(HostId),
    Title           NVARCHAR(200) NOT NULL,
    Region          NVARCHAR(150) NOT NULL,
    Tags            NVARCHAR(MAX),      -- JSON array
    Price           DECIMAL(10,2) NOT NULL,
    VirtualTourUrl  NVARCHAR(300),      -- points to Azure Blob Storage asset
    CreatedAt       DATETIME2 DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Bookings (
    BookingId       INT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NOT NULL FOREIGN KEY REFERENCES Users(UserId),
    ExperienceId    INT NOT NULL FOREIGN KEY REFERENCES Experiences(ExperienceId),
    BookingDate     DATE NOT NULL,
    Travelers       INT NOT NULL,
    Status          NVARCHAR(30) DEFAULT 'pending',   -- pending | confirmed | cancelled
    Total           DECIMAL(10,2),
    ConfirmationCode NVARCHAR(20),
    CreatedAt       DATETIME2 DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Itineraries (
    ItineraryId     INT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NOT NULL FOREIGN KEY REFERENCES Users(UserId),
    Region          NVARCHAR(150) NOT NULL,
    Days            INT NOT NULL,
    PlanJson        NVARCHAR(MAX) NOT NULL,   -- serialized day-by-day plan
    CreatedAt       DATETIME2 DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Messages (
    MessageId       INT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NOT NULL FOREIGN KEY REFERENCES Users(UserId),
    HostId          INT NOT NULL FOREIGN KEY REFERENCES Hosts(HostId),
    SenderType      NVARCHAR(10) NOT NULL,     -- 'traveler' | 'host'
    MessageText     NVARCHAR(MAX) NOT NULL,
    SentAt          DATETIME2 DEFAULT SYSUTCDATETIME()
);

CREATE TABLE ConciergeLogs (
    LogId           INT IDENTITY(1,1) PRIMARY KEY,
    UserId          INT NOT NULL FOREIGN KEY REFERENCES Users(UserId),
    MessageText     NVARCHAR(MAX) NOT NULL,
    ReplyText       NVARCHAR(MAX) NOT NULL,
    RespondedAt     DATETIME2 DEFAULT SYSUTCDATETIME()
);

-- Helpful indexes for common lookups
CREATE INDEX IX_Experiences_Region ON Experiences(Region);
CREATE INDEX IX_Bookings_UserId ON Bookings(UserId);
CREATE INDEX IX_Messages_UserHost ON Messages(UserId, HostId);