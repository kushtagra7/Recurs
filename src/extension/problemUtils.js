export function normalizeProblemUrl(url){
    try{
        const parsedUrl = new URL(url); //new URL(url) converts a URL string into an object containing information such as hostname, pathname, and search.
        /*
            const url = new URL(
            "https://leetcode.com/problems/two-sum/description/?envType=daily"
            );

            console.log(url.hostname);
            leetcode.com

            console.log(url.pathname);
            /problems/two-sum/description/

            console.log(url.search);
            ?envType=daily
        */
        const match = parsedUrl.pathname.match(
            /^\/problems\/([^/]+)/
        );
        //extracts the problem name form the url

        const isLeetCode = [
            "leetcode.com",
            "www.leetcode.com",
        ].includes(parsedUrl.hostname);

        if(!isLeetCode || !match) {
            return url;
        }

        return `https://leetcode.com/problems/${match[1]}/`;
        } catch {
            return url;
        }
}