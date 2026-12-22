---
title: "Security advice on TEI Publisher-based applications"
short: "Security advice for TEI Publisher"
lead: "Risk mitigation for applications running on eXist-db"
author: Wolfgang Meier, Magdalena Turska
date: 2026-12-22
tags:
  - announcements
  - e-editiones
coverImage: security-guide.png
coverImageCredits: 'Magdalena Turska; image background <a href="https://pixabay.com/photos/signpost-direction-blank-6609445/">Geralt on Pixabay</a>'
---

**eXist-db 6.4.2** is out. It contains important fixes and safer default settings. At this point, we do __not recommend__ updating your existing installations to eXist-db 6.4.2 **yet**.
The tighter defaults **may disable features** that some applications rely on. An accompanying release of Jinks/TEI Publisher will follow in the next few days, so if you run Jinks-based applications, you should be able to update smoothly.

Before the new Jinks/TEI Publisher is available, we have prepared this **advisory guide**. It will also be useful for maintainers of **all other eXist-db applications**.

**Note**: The advisory addresses the issues on the application level. Obviously, the better approach is to also handle them on the database level. However, this requires configuration changes and a restart. Please check the _If You Cannot Upgrade_ section in the [security defaults](https://exist-db.org/exist/apps/doc/security-defaults#cannot-upgrade).

## Advisory

You can protect your existing installation by following these steps, which apply to TEI Publisher 8 or later, including Jinks. All you need is eXide and the password of the `admin` user. It takes about 15 minutes.

If you prefer to patch manually, you can also find the necessary changes by checking the x.x.x-patch branches in either the [Jinks](https://github.com/eeditiones/jinks) repository (for version 10 and newer) or the [tei-publisher-app](https://github.com/eeditiones/tei-publisher-app) repository (versions 8 to 9).

### 1. Log in

Open `eXide`, click **Login** at the top right and log in as `admin`. If you never set a password, see the [eXist documentation](https://exist-db.org/exist/apps/doc/security).

For each step below, choose **File > New XQuery**, paste the text and click **Eval**. You do not need to save anything.

### 2. Protect your applications

This script finds all TEI Publisher applications on your server and updates the configuration of each. It keeps a copy of every file it changes.

#### Protection script

```xquery
xquery version "3.1";

(: Expressions used in your templates :)
declare variable $my-xpaths := (
    "//text",
    "//text[@type='source']",
    "//text[@type='source']/body",
    "//text[@type='translation']",
    "//text[@xml:lang='pl']/body",
    "! (.//text[@xml:lang = 'la']/body | .//text/body)[1]",
    "//teiHeader",
    "//teiHeader/fileDesc/titleStmt",
    "//teiHeader/fileDesc/titleStmt/title",
    "//teiHeader/fileDesc/titleStmt/title[1]",
    "//teiHeader/fileDesc/titleStmt/title[@type='main']",
    "//article-meta",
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
    return ``[(: request check: start :)
declare function local:request-decode($s as xs:string) as xs:string {
    try { xmldb:decode($s) } catch * { $s }
};
declare function local:request-plain($s as xs:string) as xs:string {
    translate(replace($s, "\s", ""), '"', "'")
};
declare function local:request-ok() as xs:boolean {
    let $path := local:request-decode($exist:path)
    let $read := request:get-method() = ("GET", "HEAD", "OPTIONS")
    return
        not(matches($path, "(^|/)\.\.(/|$)"))
        and not(matches($path, "/tex$") and not(matches($path, "^/+api/+document/")))
        and ($read or (matches($path, "^/+api/") and not(matches($path, "`{$static}`")) and not(matches($path, "`{$files}`", "s"))))
        and (every $param in tokenize(request:get-query-string(), "&amp;") satisfies
            let $name := local:request-decode(substring-before($param || "=", "="))
            let $value := local:request-decode(substring-after($param, "="))
            return
                not(matches($name, "^_[qx]"))
                and not($name = "_source" and $value = "yes")
                and not(matches($value, "(^|/)\.\.(/|$)"))
                and ($name != "xpath" or normalize-space($value) = ""
                    or matches($value, "^/id\('[\w.\-]+'\)$")
                    or local:request-plain($value) = (`{$xpaths}`) ! local:request-plain(.)))
};

if (not(local:request-ok())) then (
    response:set-status-code(400),
    <error>Request not allowed</error>
)
(: request check: end :)

else if (]``
};

for $app in xmldb:get-child-collections(repo:get-root())
let $folder := repo:get-root() || "/" || $app
let $file := $folder || "/controller.xql"
where util:binary-doc-available($file)
let $source := util:binary-to-string(util:binary-doc($file))
let $supported := matches($source, "modules/(lib/)?(api\.xql|\{\$(main|file)\})")
where $supported or contains($source, "tei-simple")
return
    if (contains($source, "check: start :)")) then
        $app || ": already protected"
    else if (not($supported and matches($source, "^if \(", "m"))) then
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

#### Undo script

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

### 3. Secure the default accounts

eXist-db comes with a few accounts which nobody needs to log in with. This script disables them. Your applications keep working, and visitors can still use your website without logging in.

```xquery
xquery version "3.1";

for $user in ("eXide", "monex", "packageservice", "guest")
where sm:user-exists($user)
return (
    sm:set-account-enabled($user, false()),
    $user || ": disabled"
)
```

**If your server runs in Docker**, it may be reported as "unhealthy" afterwards, although it works normally: the built-in health check logs in as `guest`. If your setup depends on this check, remove `"guest"` from the list in the script. To enable the account again, run `sm:set-account-enabled("guest", true())`.

The next script lists all accounts and shows which ones still have a default password.

```xquery
xquery version "3.1";

for $user in sm:list-users()[not(. = ("SYSTEM", "guest", "nobody"))]
let $default := some $password in ("", "simple", "demo", "admin", $user)
    satisfies xmldb:authenticate("/db", $user, $password)
order by $user
return
    $user
    || (
        if (not(sm:is-account-enabled($user))) then " - disabled"
        else if ($default) then " - CHANGE THE PASSWORD"
        else " - ok"
    )
    || (if (sm:get-user-groups($user) = "dba") then " (administrator)" else "")
```

Change the password for each account that was flagged, using a different strong password for each:

```xquery
sm:passwd("admin", "your new password")
```

Replace `admin` in the example above with the account name and run the code snippet in eXide.

After updating passwords for all affected accounts, run the listing script again to check.

**If you see an account you do not recognise** in the list, especially with administrator (dba) privileges, contact support before you delete anything.

### 4. Additional things to check

Please make sure that the server only exposes applications you intend to be public. The `/exist/rest`, `/exist/xmlrpc` and `/exist/webdav` addresses should be blocked from outside. _eXide_ and the _dashboard_ should only be reachable from your internal network. This requires a proxy to run in front of eXist-db, which is recommended in all cases.

### 5. Support

You may have IT support available in your institution if you need assistance securing your applications and hardening the server environment. If not, you may ask for community (volunteer) support in the [e-editiones Slack channel or mailing list](https://www.e-editiones.org/pages/get-in-touch/), as well as other community spaces.

A number of companies and individuals offer professional (paid) support. [eXist Solutions](https://existsolutions.com/) is the one recommended on the [eXist-db project website](https://exist-db.org/exist/apps/homepage/index.html) for general eXist-db and eXist-based applications. For TEI Publisher queries, you may prefer [Jinntec](https://jinntec.de/).

### 6. Credits

Many thanks are due to the **eXist core team**, above all Juri Leino, Duncan Paterson, Olaf Schreck, Dannes Wessels, Patrick Reinhart and Wolfgang Meier, who have generously supported the community with this major effort.