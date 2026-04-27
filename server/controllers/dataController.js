const News = require('../models/News');
const Warning = require('../models/Warning');

// --- NEWS ---
exports.getNews = async (req, res) => res.json(await News.find().sort({ _id: -1 }));
exports.createNews = async (req, res) => {
    try {
        const item = new News(req.body);
        await item.save();
        res.json({ message: "Thành công", data: item });
    } catch (e) { res.status(500).json({ error: e.message }); }
};
exports.deleteNews = async (req, res) => {
    await News.findByIdAndDelete(req.params.id);
    res.json({ success: true });
};

// --- WARNINGS ---
exports.getWarnings = async (req, res) => res.json(await Warning.find().sort({ _id: -1 }));
exports.createWarning = async (req, res) => {
    try {
        const item = new Warning(req.body);
        await item.save();
        res.json({ message: "Thành công", data: item });
    } catch (e) { res.status(500).json({ error: e.message }); }
};
exports.deleteWarning = async (req, res) => {
    await Warning.findByIdAndDelete(req.params.id);
    res.json({ success: true });
};