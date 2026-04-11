DELETE FROM tasks WHERE project_id IN (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a26'
);
DELETE FROM projects WHERE id IN (
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25',
    'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a26'
);
DELETE FROM users WHERE id IN (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13'
);
