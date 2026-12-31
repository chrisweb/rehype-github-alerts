// the markdown examples of the page
export const SAMPLES = {
    alerts: `> [!NOTE]
> Highlights information that users should take into account, even when skimming.

> [!TIP]
> Optional information to help a user be more successful.

> [!IMPORTANT]
> Crucial information necessary for users to succeed.

> [!WARNING]
> Critical content demanding immediate user attention due to potential risks.

> [!CAUTION]
> Negative potential consequences of an action.
`,
    blockquotes: `GitHub keeps these as blockquotes, and so does the plugin.

> [!NOTE] **A title on the same line**
> Only spaces may follow the alert type.

> ## A heading first
>
> [!TIP]
> The alert type has to come first.

- > [!WARNING]
  > Inside of a list.

> > [!CAUTION]
> > Inside of another blockquote.

> [!IMPORTANT]
`,
    content: `> [!TIP]
> Alerts can contain **any markdown**: \`code\`, [links](https://github.com/chrisweb/rehype-github-alerts) and lists.
>
> - first item
> - second item
>
> | Table | Works |
> | ----- | ----- |
> | yes   | too   |

> [!NOTE]
> A line that ends with two spaces  
> continues on the next line.
`,
    legacy: `Before GitHub had alert types, it had bold keywords. Turn on the legacy syntax to see them as alerts.

> **Note**
> The legacy syntax for a note.

> **Warning**
> The legacy syntax for a warning.
`,
    html: `Turn on HTML in markdown to see how alerts inside of HTML elements behave, like on GitHub.

<details>
<summary>Inside of details, it stays a blockquote</summary>

> [!NOTE]
> GitHub does not create alerts here.

</details>

<section>

> [!TIP]
> Inside of a section, it is an alert.

</section>
`,
}
