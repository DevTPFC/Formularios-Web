-- Crear tabla para guardar evaluaciones en SQL Server
-- Ejecutar este script en la base de datos 'tropical'

USE tropical;
GO

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Evaluaciones_Periodo_Prueba')
BEGIN
    CREATE TABLE Evaluaciones_Periodo_Prueba (
        ID INT IDENTITY(1,1) PRIMARY KEY,
        CodigoEmpleado NVARCHAR(20) NOT NULL,
        NombreEmpleado NVARCHAR(200) NOT NULL,
        FechaIngreso NVARCHAR(50),
        PuestoActual NVARCHAR(200),
        Departamento NVARCHAR(200),
        ConocimientoPuesto INT,
        Confiabilidad INT,
        EntregaOportuna INT,
        Confidencialidad INT,
        Responsabilidad INT,
        ActitudServicio INT,
        Comunicacion INT,
        Innovacion INT,
        Disciplina INT,
        Trato INT,
        UtilizaEPP INT,
        CuidaHerramientas INT,
        PuntajeTotal INT,
        Resumen NVARCHAR(MAX),
        AccionesCapacitacion NVARCHAR(MAX),
        FechaRH DATE,
        FechaSupervisor DATE,
        NombreSupervisor NVARCHAR(200),
        FechaEvaluacion DATETIME DEFAULT GETDATE(),
        FechaCreacion DATETIME DEFAULT GETDATE()
    );
    
    PRINT 'Tabla Evaluaciones_Periodo_Prueba creada exitosamente';
END
ELSE
BEGIN
    PRINT 'La tabla Evaluaciones_Periodo_Prueba ya existe';
END
GO
