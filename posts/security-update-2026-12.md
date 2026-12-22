---
title: "Security advice on eXist-db and eXist application"
short: "Security advice for eXist-db"
lead: "Risk mitigation for applications running on eXist-db"
author: Wolfgang Meier, Magdalena Turska
date: 2026-12-22
tags:
  - announcements
  - e-editiones
coverImage: luis-villasmil-security.jpg
coverImageCredits: 'Photo by <a href="https://unsplash.com/@villxsmil?utm_source=unsplash&amp;utm_medium=referral&amp;utm_content=creditCopyText">Luis Villasmil</a> on <a href="https://unsplash.com/photos/person-in-hoodie-against-brick-wall-S2qA7JhjI6Y?utm_source=unsplash&amp;utm_medium=referral&amp;utm_content=creditCopyText">Unsplash</a>'
---

# Increase protection of existing installations

**eXist-db 6.4.2** is out. It addresses a number of vulnerabilities and provides safer default settings. The full release notes are [here](https://exist-db.org/exist/apps/wiki/blogs/eXist/eXistdb642). 

Many thanks are due to the **eXist core team**, above all Juri Leino, Duncan Paterson, Olaf Schreck, Dannes Wessels, Patrick Reinhart and Wolfgang Meier, who have generously supported the community with this major effort.

The tighter defaults **may disable features** that some applications rely on. An accompanying release of Jinks/TEI Publisher will follow in the next few days, so if you run Jinks-based applications, you should be able to update smoothly. 

Before the new Jinks/TEI Publisher is available we have prepared this **advisory guide**. It will also be useful for maintainers of **all other eXist-db applications**.

Apart from the list below, make sure to follow the [security defaults](https://exist-db.org/exist/apps/doc/security-defaults) and [good practice for production use](https://exist-db.org/exist/apps/doc/production_good_practice).

## TEI Publisher applications

At this point, we do __not recommend__ to update your existing installations to eXist-db 6.4.2 **yet**. A new release of TEI Publisher 11, which will work on eXist 6.4.2 and 7 is to be expected in the next days.

However, you can protect your existing installation by following these steps, which apply for all TEI Publisher and Jinks versions from 7 to 11.0.2. All you need is eXide and the password of the `admin` user. It takes about 15 minutes.

For non-TEI Publisher applications, you'd need to adapt the script or go through the issues manually.

## 1. Log in

Open `eXide`, click **Login** at the top right and log in as `admin`. If the password is empty, just leave the field blank.

For each step below, choose **File > New XQuery**, paste the text and click **Eval**. You do not need to save anything.

## 2. Protect your applications

This script finds all TEI Publisher applications on your server and adds a security check to each. It keeps a copy of every file it changes.

### Diagnostic script

```xquery
xquery version "3.1";

(: Expressions your own templates use in the "xpath" attribute of pb-view :)
declare variable $my-xpaths := (
    "//text",
    "//text[@type='source']",
    "//text[@type='translation']",
    "//teiHeader",
    "//teiHeader/fileDesc/titleStmt/title",
    "//div[@type='original']"
);

declare variable $backup := "controller-backup.xql";

declare function local:check($source as xs:string) as xs:string {
    let $jinks := contains($source, "deploy-api.xql")
    let $folders := (analyze-string($source, "\((resources\|transform\|templates[^)]*)\)")//*:group/string(), "resources|transform|templates")[1]
    let $static := if ($jinks) then "^$" else "/(" || $folders || ")/|/odd/.*\.css$|/modules/.*\.json$"
    let $files :=
        if ($jinks) then "\.(json|js|css|md|png|svg|ttf|woff2)$"
        else if (contains($source, "not(matches($exist:path, ""^/+api/+""))")) then "^$"
        else "\.(png|jpg|jpeg|gif|tif|tiff|txt|mei)$"
    let $xpaths := string-join($my-xpaths ! ('"' || replace(replace(., "&amp;", "&amp;amp;"), '"', '""') || '"'), ", ")
    return ``[(: security check: start :)
declare function local:security-decode($s as xs:string) as xs:string {
    try { xmldb:decode($s) } catch * { $s }
};
declare function local:security-plain($s as xs:string) as xs:string {
    translate(replace($s, "\s", ""), '"', "'")
};
declare function local:security-ok() as xs:boolean {
    let $path := local:security-decode($exist:path)
    let $read := request:get-method() = ("GET", "HEAD", "OPTIONS")
    return
        not(matches($path, "(^|/)\.\.(/|$)"))
        and not(matches($path, "/tex$") and not(matches($path, "^/+api/+document/")))
        and ($read or (matches($path, "^/+api/") and not(matches($path, "`{$static}`")) and not(matches($path, "`{$files}`", "s"))))
        and (every $param in tokenize(request:get-query-string(), "&amp;") satisfies
            let $name := local:security-decode(substring-before($param || "=", "="))
            let $value := local:security-decode(substring-after($param, "="))
            return
                not($name = ("_query", "_xpath", "_xsl", "_source"))
                and not(matches($value, "(^|/)\.\.(/|$)"))
                and ($name != "xpath" or normalize-space($value) = ""
                    or matches($value, "^/id\('[\w.\-]+'\)$")
                    or local:security-plain($value) = (`{$xpaths}`) ! local:security-plain(.)))
};

if (not(local:security-ok())) then (
    response:set-status-code(400),
    <error>Request not allowed</error>
)
(: security check: end :)

else if (]``
};

for $app in xmldb:get-child-collections(repo:get-root())
let $folder := repo:get-root() || "/" || $app
let $file := $folder || "/controller.xql"
where util:binary-doc-available($file)
let $source := util:binary-to-string(util:binary-doc($file))
where matches($source, "modules/(lib/)?(api\.xql|\{\$(main|file)\})")
return
    if (contains($source, "security check: start")) then
        $app || ": already protected"
    else if (not(matches($source, "^if \(", "m"))) then
        $app || ": PLEASE ASK FOR HELP, this application could not be protected"
    else
        let $first := analyze-string($source, "^if \(", "m")/*:match[1]
        let $new := string-join($first/preceding-sibling::node()) || local:check($source) || string-join($first/following-sibling::node())
        let $saved := (
            xmldb:store($folder, $backup, $source, "application/xquery"),
            xmldb:store($folder, "controller.xql", $new, "application/xquery")
        )
        return $app || ": protected"
```

Every application should be listed as **protected**. If one says **PLEASE ASK FOR HELP**, contact support if you need advice.

Now open your website and click through a few pages. If part of a text stays empty, one of your templates probably uses its own `xpath` expression. Run the `undo script` below, add the expression to the list at the top of the script, and run it again.

### Undo script

```xquery
xquery version "3.1";

for $app in xmldb:get-child-collections(repo:get-root())
let $folder := repo:get-root() || "/" || $app
where util:binary-doc-available($folder || "/controller-backup.xql")
let $source := util:binary-to-string(util:binary-doc($folder || "/controller-backup.xql"))
let $restored := (
    xmldb:store($folder, "controller.xql", $source, "application/xquery"),
    xmldb:remove($folder, "controller-backup.xql")
)
return $app || ": restored"
```

</details>

## 3. Change the default passwords

This script lists all accounts and shows which ones still have a default password.

```xquery
xquery version "3.1";

for $user in sm:list-users()[not(. = ("SYSTEM", "guest", "nobody"))]
let $default := some $password in ("", "simple", "demo", "admin", $user)
    satisfies xmldb:authenticate("/db", $user, $password)
order by $user
return
    $user
    || (if ($default) then " - CHANGE THE PASSWORD" else " - ok")
    || (if (sm:get-user-groups($user) = "dba") then " (administrator)" else "")
```

Change password for each account that was flagged, using a different strong password for each:

```xquery
sm:passwd("admin", "your new password")
```

Replace the `admin` from the example above with the account name and run the code snippet in eXide. 

After updating passwords for all affected accounts, run the list again to check. 

**If you see an account you do not recognise** in the list, especially with administrator (dba) privileges, contact support before you delete anything.

## 4. Additional things to check

Please make sure that the server only exposes applications you intend to be public. The `/exist/rest`, `/exist/xmlrpc` and `/exist/webdav` addresses should be blocked from outside. _eXide_ and the _dashboard_ should only be reachable from your internal network. This requires a proxy to run in front of eXist-db, which is recommended in all cases.

## 5. Support

You may have IT Support available in your institution if you need assistance securing your applications and hardening the server environment. If not, you may ask for community (volunteer) support in [e-editiones Slack channel or mailing list](https://www.e-editiones.org/pages/get-in-touch/), as well as other community spaces.

A number of companies and individuals offer professional (paid) support. [eXist Solutions](https://existsolutions.com/) is the one recommended on [eXist-db project website](https://exist-db.org/exist/apps/homepage/index.html) for general eXist-db and eXist-based applications. For TEI Publisher queries you may prefer [Jinntec](https://jinntec.de/).