const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');

const { Department, Employee } = require('../models');

async function renderEmployeePage(res, options = {}) {
    const searchTerm = String(options.search || '').trim();


    const employeeWhere = searchTerm ? {
        [Op.or]: [
            { code: { [Op.like]: `%${searchTerm}%` } },
            { firstName: { [Op.like]: `%${searchTerm}%` } },
            { gender: { [Op.like]: `%${searchTerm}%` } },
            { email: { [Op.like]: `%${searchTerm}%` } },
            { phone: { [Op.like]: `%${searchTerm}%` } },
            { position: { [Op.like]: `%${searchTerm}%` } },
            { address: { [Op.like]: `%${searchTerm}%` } },
            { '$department.name$': { [Op.like]: `%${searchTerm}%` } }
        ]
    } : {};

    const [departments, employees] = await Promise.all([
        Department.findAll({ order: [['name', 'ASC']] }),
        Employee.findAll({
            where: employeeWhere,
            include: [{
                model: Department,
                as: 'department',
                attributes: ['id', 'name'],
                required: false
            }],
            order: [['id', 'DESC']]
        })
    ]);

    return res.status(options.status || 200).render('index', {
        departments,
        employees,
        employeeToEdit: options.employeeToEdit || null,
        error: options.error || null,
        success: options.success || null,
        searchTerm
    });
}

function getEmployeeData(body) {
    const data = {
        code: String(body.code || '').trim(),
        firstName: String(body.firstName || '').trim(),
        gender: String(body.gender || '').trim(),
        dateOfBirth: String(body.dateOfBirth || '').trim(),
        email: String(body.email || '').trim(),
        phone: String(body.phone || '').trim(),
        departId: body.departId ? Number(body.departId) : NaN,
        position: String(body.position || '').trim(),
        salary: String(body.salary || '').trim(),
        hiredDate: String(body.hiredDate || '').trim(),
        address: String(body.address || '').trim() || null
    };

    const requiredFields = [
        ['Employee code', data.code],
        ['First name', data.firstName],
        ['Gender', data.gender],
        ['Date of birth', data.dateOfBirth],
        ['Email', data.email],
        ['Phone', data.phone],
        ['Position', data.position],
        ['Salary', data.salary],
        ['Hired date', data.hiredDate]
    ];

    for (const [label, value] of requiredFields) {
        if (!value) {
            throw new Error(`${label} is required.`);
        }
    }

    if (!['Male', 'Female'].includes(data.gender)) {
        throw new Error('Please select a valid gender.');
    }

    if (!Number.isInteger(data.departId) || data.departId < 1) {
        throw new Error('Please select a valid department.');
    }

    // HTML date inputs submit dates in YYYY-MM-DD format.
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!datePattern.test(data.dateOfBirth) || !datePattern.test(data.hiredDate)) {
        throw new Error('Enter valid dates for date of birth and hired date.');
    }

    // DECIMAL(10,2): up to 8 digits before the decimal point and 2 after it.
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(data.salary)) {
        throw new Error('Salary must be a non-negative number with up to 2 decimal places.');
    }

    return data;
}

// GET: Show the employee management page.
router.get('/', async (req, res) => {
    try {
        await renderEmployeePage(res, {
            success: req.query.success || null,
            search: req.query.search || ''
        });
    } catch (error) {
        console.error('Error loading employee page:', error);
        res.status(500).send('Unable to load employees. Check the database connection and table names.');
    }
});

// POST: Save a new employee.
router.post('/save', async (req, res) => {
    try {
        const employeeData = getEmployeeData(req.body);

        // Confirm that the selected department exists before creating the employee.
        const department = await Department.findByPk(employeeData.departId);
        if (!department) {
            throw new Error('The selected department does not exist. Please select another department.');
        }

        await Employee.create(employeeData);
        return res.redirect('/?success=' + encodeURIComponent('Employee saved successfully.'));
    } catch (error) {
        console.error('Error saving employee:', error);
        return renderEmployeePage(res, {
            status: 400,
            employeeToEdit: { ...req.body, id: null },
            error: error.message || 'Error saving employee.'
        });
    }
});

// GET: Load an employee into the form for editing.
router.get('/edit/:id', async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);

        if (!employee) {
            return res.status(404).send('Employee not found.');
        }

        return renderEmployeePage(res, { employeeToEdit: employee });
    } catch (error) {
        console.error('Error loading employee for editing:', error);
        return res.status(500).send('Unable to load the employee for editing.');
    }
});

// POST: Update an existing employee.
router.post('/update/:id', async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);

        if (!employee) {
            return res.status(404).send('Employee not found.');
        }

        const employeeData = getEmployeeData(req.body);
        const department = await Department.findByPk(employeeData.departId);

        if (!department) {
            throw new Error('The selected department does not exist. Please select another department.');
        }

        await employee.update(employeeData);
        return res.redirect('/?success=' + encodeURIComponent('Employee updated successfully.'));
    } catch (error) {
        console.error('Error updating employee:', error);
        return renderEmployeePage(res, {
            status: 400,
            employeeToEdit: { ...req.body, id: req.params.id },
            error: error.message || 'Error updating employee.'
        });
    }
});

// POST: Delete an employee. Deletion is intentionally not done with GET.
router.post('/delete/:id', async (req, res) => {
    try {
        const employee = await Employee.findByPk(req.params.id);

        if (!employee) {
            return res.status(404).send('Employee not found.');
        }

        await employee.destroy();
        return res.redirect('/?success=' + encodeURIComponent('Employee deleted successfully.'));
    } catch (error) {
        console.error('Error deleting employee:', error);
        return res.status(500).send('Unable to delete employee.');
    }
});

// POST: Add a department so the employee dropdown can be populated if needed.
router.post('/departments', async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();

        if (!name) {
            throw new Error('Department name is required.');
        }

        await Department.create({ name });
        return res.redirect('/?success=' + encodeURIComponent('Department added successfully.'));
    } catch (error) {
        console.error('Error adding department:', error);
        return renderEmployeePage(res, {
            status: 400,
            error: error.message || 'Unable to add department.'
        });
    }
});

module.exports = router;
