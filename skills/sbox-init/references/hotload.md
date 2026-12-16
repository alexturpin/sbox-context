# Temporary editor hotload check

Read `sbox-cli --skill sbox-cli/references/authoring-tools.md` and the installed project reference. Work from the verified game root. Use the project's coordination policy if applicable.

1. Check `instance_status` for the editor PID, `editor_status` for a clean idle scene and `compile_status` for a successful baseline. Record the console cursor. Skip the probe if these conditions are unavailable or editor code changes are disallowed.
2. Generate a fresh short hexadecimal suffix. Replace every occurrence of `TOKEN` below. Confirm the tool is absent with `search_tools`. Create a new file exclusively at `Editor/SboxInitProbeTOKEN.cs`. Never overwrite an existing file.

```csharp
namespace Editor.Mcp;

public static class SboxInitProbeTOKEN
{
    /// <summary>Return the setup probe identifier without changing the scene.</summary>
    [McpTool.ReadOnly( "sbox_init_probe_TOKEN" )]
    public static string Check() => nameof( SboxInitProbeTOKEN );
}
```

3. Poll with a deadline for compilation to settle **and** the unique tool to appear. Watch for compiler errors. Discover its schema, call it with no arguments, and compare the reply with the generated class name. Confirm the PID is unchanged and inspect new console messages. Report any hotload errors even when the call works.
4. In a finally block remove only the temporary file you created, after confirming its bytes still match. Preserve any external edits and report the path if cleanup is blocked. Wait for the tool to disappear and recheck compilation, console delta, original scene and unsaved state. Report incomplete checks and cleanup failures separately. Leave the editor open and the scene untouched.
