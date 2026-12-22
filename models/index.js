const sequelize = require('../config/database');
const Department = require('./department');
const Employee = require('./employee');

// One Department has many Employees.
Department.hasMany(Employee, {
    foreignKey: 'departId',
    as: 'employees'
});

// Each Employee belongs to one Department.
Employee.belongsTo(Department, {
    foreignKey: 'departId',
    as: 'department'
});

module.exports = {
    sequelize,
    Department,
    Employee
};
