const { Course } = require('../models/projectModels');
const { asyncHandler } = require('../middlewares/authMiddleware');
const { buildSlug } = require('../utils/helpers');
const { notifyStaffOfCourseChange } = require('./notificationController');

const formatActorLabel = user => {
    if (!user) return 'A staff member';
    const roleLabel = user.role === 'admin' ? 'Admin' : 'Instructor';
    return `${roleLabel} ${user.name || user.email || ''}`.trim();
};

const buildCourseLearnPath = (course, lessonTitle = '') => {
    const rawSlug = buildSlug(course?.title || course?.subject || 'course');
    const courseSlug = rawSlug.replace(/-tutorial$/, '') || rawSlug;
    if (!lessonTitle) return `/learn/${courseSlug}`;
    const lessonSlug = buildSlug(lessonTitle) || 'home';
    return `/learn/${courseSlug}/${lessonSlug}`;
};

const createCourse = asyncHandler(async (req, res) => {
    const course = await Course.create(req.body);

    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '📚 New Course Created',
        message: `${formatActorLabel(req.staffUser)} created course "${course.title}".`,
        link: '/admin/courses',
        learnerNotification: {
            title: '🎉 New Course Available',
            message: `Check out the new course "${course.title}" (${course.subject}) in the catalog!`,
            link: buildCourseLearnPath(course),
        },
    });

    res.status(201).json(course);
});

const listCourses = asyncHandler(async (_req, res) => {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
});

const getCourse = asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.courseId);

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    res.json(course);
});

const updateCourse = asyncHandler(async (req, res) => {
    const course = await Course.findByIdAndUpdate(req.params.courseId, req.body, {
        new: true,
        runValidators: true,
    });

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '✏️ Course Updated',
        message: `${formatActorLabel(req.staffUser)} updated course "${course.title}".`,
        link: '/admin/courses',
    });

    res.json(course);
});

const deleteCourse = asyncHandler(async (req, res) => {
    const course = await Course.findByIdAndDelete(req.params.courseId);

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '🗑️ Course Deleted',
        message: `${formatActorLabel(req.staffUser)} deleted course "${course.title}".`,
        link: '/admin/courses',
    });

    res.json({ message: 'Course removed successfully.' });
});

const addModule = asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.courseId);

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    course.modules.push(req.body);
    await course.save();

    const addedModule = course.modules[course.modules.length - 1];
    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '📦 Module Added',
        message: `${formatActorLabel(req.staffUser)} added module "${addedModule?.title || req.body.title}" to "${course.title}".`,
        link: '/admin/courses',
    });

    res.status(201).json(course);
});

const updateModule = asyncHandler(async (req, res) => {
    const { courseId, moduleId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
        return res.status(404).json({ error: 'Module not found.' });
    }

    const { title, description, order } = req.body;
    if (typeof title === 'string') module.title = title;
    if (typeof description === 'string') module.description = description;
    if (typeof order !== 'undefined') module.order = Number(order) || 0;

    await course.save();

    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '✏️ Module Updated',
        message: `${formatActorLabel(req.staffUser)} updated module "${module.title}" in "${course.title}".`,
        link: '/admin/courses',
    });

    res.json(course);
});

const deleteModule = asyncHandler(async (req, res) => {
    const { courseId, moduleId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
        return res.status(404).json({ error: 'Module not found.' });
    }

    const deletedModuleTitle = module.title;
    module.deleteOne();
    await course.save();

    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '🗑️ Module Deleted',
        message: `${formatActorLabel(req.staffUser)} deleted module "${deletedModuleTitle}" from "${course.title}".`,
        link: '/admin/courses',
    });

    res.json({ message: 'Module deleted successfully.' });
});

const addLesson = asyncHandler(async (req, res) => {
    const { courseId, moduleId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
        return res.status(404).json({ error: 'Module not found.' });
    }

    module.lessons.push(req.body);
    await course.save();

    const addedLesson = module.lessons[module.lessons.length - 1];
    const lessonTitle = addedLesson?.title || req.body.title || 'New Lesson';

    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '📖 New Lesson Added',
        message: `${formatActorLabel(req.staffUser)} added lesson "${lessonTitle}" to "${course.title}" (${module.title}).`,
        link: '/admin/courses',
        learnerNotification: {
            title: `📖 New Lesson in ${course.title}`,
            message: `A new lesson "${lessonTitle}" was just added to ${module.title}.`,
            link: buildCourseLearnPath(course, lessonTitle),
        },
    });

    res.status(201).json(course);
});

const updateLesson = asyncHandler(async (req, res) => {
    const { courseId, moduleId, lessonId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
        return res.status(404).json({ error: 'Module not found.' });
    }

    const lesson = module.lessons.id(lessonId);
    if (!lesson) {
        return res.status(404).json({ error: 'Lesson not found.' });
    }

    Object.assign(lesson, req.body);
    await course.save();

    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '✏️ Lesson Edited',
        message: `${formatActorLabel(req.staffUser)} edited lesson "${lesson.title}" in "${course.title}" (${module.title}).`,
        link: '/admin/courses',
    });

    res.json(course);
});

const deleteLesson = asyncHandler(async (req, res) => {
    const { courseId, moduleId, lessonId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
        return res.status(404).json({ error: 'Course not found.' });
    }

    const module = course.modules.id(moduleId);
    if (!module) {
        return res.status(404).json({ error: 'Module not found.' });
    }

    const lesson = module.lessons.id(lessonId);
    if (!lesson) {
        return res.status(404).json({ error: 'Lesson not found.' });
    }

    const deletedLessonTitle = lesson.title;
    lesson.deleteOne();
    await course.save();

    await notifyStaffOfCourseChange({
        actor: req.staffUser,
        title: '🗑️ Lesson Deleted',
        message: `${formatActorLabel(req.staffUser)} deleted lesson "${deletedLessonTitle}" from "${course.title}" (${module.title}).`,
        link: '/admin/courses',
    });

    res.json({ message: 'Lesson deleted successfully.' });
});

const globalSearch = asyncHandler(async (req, res) => {
    const rawQuery = String(req.query.q || '').trim();
    if (!rawQuery) {
        return res.json({ results: [] });
    }

    const escapedQuery = rawQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedQuery, 'i');

    const courses = await Course.find({ isPublished: { $ne: false } }).lean();
    const results = [];

    for (const course of courses) {
        const rawTitleSlug = buildSlug(course.title || course.subject);
        const courseSlug = rawTitleSlug.replace(/-tutorial$/, '') || rawTitleSlug;
        const courseMatches =
            regex.test(course.title || '') ||
            regex.test(course.subject || '') ||
            regex.test(course.description || '') ||
            (Array.isArray(course.tags) && course.tags.some(tag => regex.test(tag)));

        const modules = Array.isArray(course.modules) ? course.modules : [];
        const totalLessons = modules.reduce(
            (sum, m) => sum + (Array.isArray(m.lessons) ? m.lessons.length : 0),
            0
        );

        if (courseMatches) {
            results.push({
                id: `course-${course._id}`,
                type: 'Course',
                title: course.title,
                subtitle: `${course.subject || 'Course'} · ${modules.length} modules · ${totalLessons} lessons`,
                path: `/learn/${courseSlug}`,
            });
        }

        for (const mod of modules) {
            const lessons = Array.isArray(mod.lessons) ? mod.lessons : [];
            for (const lesson of lessons) {
                const lessonMatches =
                    regex.test(lesson.title || '') ||
                    regex.test(lesson.overview || '') ||
                    (Array.isArray(lesson.tags) && lesson.tags.some(tag => regex.test(tag)));

                if (lessonMatches) {
                    const lessonSlug = buildSlug(lesson.title) || 'home';
                    results.push({
                        id: `lesson-${lesson._id}`,
                        type: 'Lesson',
                        title: lesson.title,
                        subtitle: `${course.title} · ${mod.title}`,
                        path: `/learn/${courseSlug}/${lessonSlug}`,
                    });
                }
            }
        }
    }

    res.json({ results: results.slice(0, 10) });
});

module.exports = {
    createCourse,
    listCourses,
    getCourse,
    updateCourse,
    deleteCourse,
    addModule,
    updateModule,
    deleteModule,
    addLesson,
    updateLesson,
    deleteLesson,
    globalSearch,
};
