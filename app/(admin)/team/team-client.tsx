"use client";

import {
  Card,
  Grid,
  Note,
  PageHeader,
  Table,
  TableWrap,
  Tag,
  Td,
  Th,
  Tr,
} from "@/components/ui";
import { C } from "@/lib/colors";
import type { TeamPayload } from "@/lib/data/team";
import type { AdminRole } from "@/lib/types";

const roleColor: Record<AdminRole, string> = {
  owner: C.purple,
  admin: C.blue,
  support: C.teal,
  viewer: "#56627A",
};

const roleDescriptions: Record<AdminRole, string> = {
  owner: "Full access, including team and sensitive settings permissions.",
  admin: "Admin dashboard access, excluding owner-only permissions.",
  support: "Member and support access.",
  viewer: "Read-only access to overview, subscriptions, and usage.",
};

function roleLabel(role: AdminRole) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export function TeamClient({ data }: { data: TeamPayload }) {
  return (
    <>
      <PageHeader
        title="Team"
        subtitle="Administrator accounts from Supabase Auth"
      />

      <Grid columns="2-1">
        <TableWrap>
          <Table>
            <thead>
              <Tr>
                <Th>Name</Th>
                <Th>Role</Th>
                <Th className="hide-m">2-step sign-in</Th>
                <Th className="hide-m">Last seen</Th>
              </Tr>
            </thead>
            <tbody>
              {data.team.map((member) => (
                <Tr key={member.id}>
                  <Td>
                    <b>{member.full_name}</b>
                    <Note>{member.email}</Note>
                  </Td>
                  <Td>
                    <Tag color={roleColor[member.role]}>
                      {roleLabel(member.role)}
                    </Tag>
                  </Td>
                  <Td className="hide-m">
                    {member.two_factor_enabled ? (
                      <span className="font-extrabold text-teal">On</span>
                    ) : (
                      <span className="font-extrabold text-[#C2401F]">
                        Not set up
                      </span>
                    )}
                  </Td>
                  <Td className="hide-m">{member.last_seen_label}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>

        <Card>
          <h3 className="text-[15px] font-bold">Role permissions</h3>
          {(
            Object.entries(roleDescriptions) as Array<[AdminRole, string]>
          ).map(([role, detail]) => (
            <div key={role} className="mt-2.5">
              <Tag color={roleColor[role]}>{roleLabel(role)}</Tag>
              <Note className="mt-1 text-[12.5px]">{detail}</Note>
            </div>
          ))}
        </Card>
      </Grid>

      <Card className="mt-3.5">
        <h3 className="text-[15px] font-bold">
          App settings, invitations, alerts, and audit history
        </h3>
        <Note className="mt-1">
          These controls are unavailable because the current database has no
          settings, email-alert, or activity-log tables, and no invite workflow
          is configured. Persistent login auditing and the dashboard&apos;s
          15-minute failed-login lockout also require the missing activity log;
          Supabase Auth rate limits still apply.
        </Note>
      </Card>
    </>
  );
}
