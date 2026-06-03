export function SettingsPage() {
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-text-primary mb-2">Settings</h1>
      <p className="text-sm text-text-secondary mb-8">
        Application-wide configuration and preferences.
      </p>

      <div className="space-y-6">
        <section className="p-6 bg-surface-secondary border border-border rounded-xl">
          <h2 className="text-base font-semibold text-text-primary mb-4">Defaults</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Default AWS Region
              </label>
              <select className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-accent transition-colors">
                <option value="us-east-1">US East (N. Virginia)</option>
                <option value="us-west-2">US West (Oregon)</option>
                <option value="eu-west-1">EU (Ireland)</option>
                <option value="eu-central-1">EU (Frankfurt)</option>
                <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">
                Default IaC Output Format
              </label>
              <select className="w-full px-4 py-2.5 bg-surface-tertiary border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-accent transition-colors">
                <option value="terraform">Terraform (HCL)</option>
                <option value="cloudformation">CloudFormation (YAML)</option>
                <option value="pulumi">Pulumi (TypeScript)</option>
              </select>
            </div>
          </div>
        </section>

        <section className="p-6 bg-surface-secondary border border-border rounded-xl">
          <h2 className="text-base font-semibold text-text-primary mb-4">Editor</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-primary">Auto-save diagrams</p>
                <p className="text-xs text-text-muted">Automatically save canvas changes every 30 seconds</p>
              </div>
              <Toggle defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-primary">Show minimap</p>
                <p className="text-xs text-text-muted">Display a minimap in the diagram editor</p>
              </div>
              <Toggle defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-primary">Snap to grid</p>
                <p className="text-xs text-text-muted">Align nodes to a grid when dragging</p>
              </div>
              <Toggle />
            </div>
          </div>
        </section>

        <section className="p-6 bg-surface-secondary border border-border rounded-xl">
          <h2 className="text-base font-semibold text-text-primary mb-4">About</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">Version</span>
              <span className="text-text-primary font-mono">0.1.0-beta</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Backend</span>
              <span className="text-text-primary font-mono">Go (auto-connected)</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" defaultChecked={defaultChecked} className="sr-only peer" />
      <div className="w-9 h-5 bg-surface-tertiary border border-border rounded-full peer peer-checked:bg-accent peer-checked:border-accent transition-colors after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-3.5 after:w-3.5 after:transition-transform peer-checked:after:translate-x-4" />
    </label>
  )
}
