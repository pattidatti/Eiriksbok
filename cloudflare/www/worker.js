export default {
    fetch(req) {
        const u = new URL(req.url);
        return Response.redirect(`https://xn--lrmeg-sra.no${u.pathname}${u.search}`, 301);
    },
};
