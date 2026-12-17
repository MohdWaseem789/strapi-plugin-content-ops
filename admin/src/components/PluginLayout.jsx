import { NavLink } from 'react-router-dom';
import { Flex, Typography } from '@strapi/design-system';
import { Layouts, Page } from '@strapi/strapi/admin';
import pluginPermissions from '../permissions';
import { PLUGIN_ID } from '../pluginId';

const linkStyle = ({ isActive }) => ({
  padding: '8px 12px',
  borderRadius: 4,
  textDecoration: 'none',
  background: isActive ? 'neutral150' : 'transparent',
  color: 'inherit',
});

const PluginLayout = ({ title, subtitle, children }) => (
  <Page.Protect permissions={pluginPermissions.access}>
    <Layouts.Root>
      <Layouts.Header title={title} subtitle={subtitle} />
      <Layouts.Content>
        <Flex gap={2} marginBottom={6} role="navigation" aria-label="ContentOps sections">
          <NavLink to={`/plugins/${PLUGIN_ID}`} style={linkStyle}>
            <Typography>Operations</Typography>
          </NavLink>
          <NavLink to={`/plugins/${PLUGIN_ID}/explorer`} style={linkStyle}>
            <Typography>Content explorer</Typography>
          </NavLink>
          <NavLink to={`/plugins/${PLUGIN_ID}/templates`} style={linkStyle}>
            <Typography>Templates &amp; schedules</Typography>
          </NavLink>
        </Flex>
        {children}
      </Layouts.Content>
    </Layouts.Root>
  </Page.Protect>
);

export { PluginLayout };